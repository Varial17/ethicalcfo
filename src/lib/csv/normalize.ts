import type { TaskRow } from "@/types/task";

const DONE_STATUSES = new Set(["done", "complete"]);

export type RawCsvRow = Record<string, string | undefined>;

export type NormalizedRow = {
  task: TaskRow;
  assignees: string[];
};

export type NormalizeOutcome =
  | { ok: true; row: NormalizedRow }
  | { ok: false; reason: string };

function emptyToNull(v: string | undefined | null): string | null {
  if (v === undefined || v === null) return null;
  const t = v.trim();
  if (!t || t === "null" || t === "NaN") return null;
  return t;
}

function parseEpochMs(v: string | undefined | null): string | null {
  const s = emptyToNull(v);
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return null;
  return new Date(n).toISOString();
}

function parseInteger(v: string | undefined | null): number | null {
  const s = emptyToNull(v);
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return Math.trunc(n);
}

// ClickUp exports assignees as a bracketed pseudo-array, e.g.
//   "[Moushumi Sikand ,Shabana Yasmin Ismail]"  or  "[Shabana Yasmin Ismail]"  or  "[]"
export function parseAssignees(raw: string | undefined | null): string[] {
  if (!raw) return [];
  let s = raw.trim();
  if (s.startsWith("[")) s = s.slice(1);
  if (s.endsWith("]")) s = s.slice(0, -1);
  if (!s.trim()) return [];
  return s
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function isDoneStatus(status: string | null): boolean {
  if (!status) return false;
  return DONE_STATUSES.has(status.toLowerCase().trim());
}

export function normalizeRow(raw: RawCsvRow): NormalizeOutcome {
  const task_id = emptyToNull(raw["Task ID"]);
  const task_name = emptyToNull(raw["Task Name"]);
  if (!task_id) return { ok: false, reason: "Missing Task ID" };
  if (!task_name) return { ok: false, reason: "Missing Task Name" };

  const status = emptyToNull(raw["Status"]);
  const task: TaskRow = {
    task_id,
    task_name,
    task_content: emptyToNull(raw["Task Content"]),
    status,
    is_done: isDoneStatus(status),
    priority: parseInteger(raw["Priority"]),
    due_date: parseEpochMs(raw["Due Date"]),
    start_date: parseEpochMs(raw["Start Date"]),
    date_created: parseEpochMs(raw["Date Created"]),
    list_name: emptyToNull(raw["List Name"]),
    space_name: emptyToNull(raw["Space Name"]),
    home_location: emptyToNull(raw["Home Location"]),
    parent_id: emptyToNull(raw["Parent ID"]),
    time_estimated: parseInteger(raw["Time Estimated"]),
    time_spent: parseInteger(raw["Time Spent"]),
    task_link: emptyToNull(raw["Task Link"]),
  };

  return {
    ok: true,
    row: { task, assignees: parseAssignees(raw["Assignees"]) },
  };
}
