import type { SupabaseClient } from "@supabase/supabase-js";
import type { ImportResult } from "@/types/task";
import { parseCsv } from "./parse";
import { normalizeRow, type NormalizedRow } from "./normalize";

const TASK_BATCH = 500;

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function importCsv(
  supabase: SupabaseClient,
  csvText: string,
): Promise<ImportResult> {
  const raw = parseCsv(csvText);
  const errors: ImportResult["errors"] = [];
  const normalized: NormalizedRow[] = [];

  raw.forEach((r, i) => {
    const out = normalizeRow(r);
    if (out.ok) normalized.push(out.row);
    else errors.push({ row: i + 2, reason: out.reason }); // +2 = header + 1-based
  });

  if (!normalized.length) {
    return { totalRows: raw.length, inserted: 0, errors };
  }

  // De-duplicate by task_id (keep last occurrence) so a single CSV with repeats
  // doesn't break the upsert.
  const taskMap = new Map<string, NormalizedRow>();
  for (const row of normalized) taskMap.set(row.task.task_id, row);
  const deduped = Array.from(taskMap.values());

  // Upsert tasks in batches.
  for (const batch of chunk(deduped.map((n) => n.task), TASK_BATCH)) {
    const { error } = await supabase
      .from("tasks")
      .upsert(batch, { onConflict: "task_id" });
    if (error) throw new Error(`Task upsert failed: ${error.message}`);
  }

  // Refresh assignees: clear existing rows for these task_ids, then insert current set.
  const taskIds = deduped.map((n) => n.task.task_id);
  for (const idBatch of chunk(taskIds, TASK_BATCH)) {
    const { error } = await supabase
      .from("task_assignees")
      .delete()
      .in("task_id", idBatch);
    if (error) throw new Error(`Assignee delete failed: ${error.message}`);
  }

  const assigneeRows = deduped.flatMap((n) =>
    n.assignees.map((a) => ({ task_id: n.task.task_id, assignee: a })),
  );
  for (const batch of chunk(assigneeRows, TASK_BATCH)) {
    const { error } = await supabase.from("task_assignees").insert(batch);
    if (error) throw new Error(`Assignee insert failed: ${error.message}`);
  }

  return { totalRows: raw.length, inserted: deduped.length, errors };
}
