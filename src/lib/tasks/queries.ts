import { getServerSupabase } from "@/lib/supabase/server";
import type { TaskRow, TaskWithAssignees } from "@/types/task";

const SELECT_COLUMNS =
  "task_id,task_name,task_content,status,is_done,priority,due_date,start_date,date_created,list_name,space_name,home_location,parent_id,time_estimated,time_spent,task_link,imported_at";

export async function fetchAllTasksWithAssignees(): Promise<TaskWithAssignees[]> {
  const supabase = getServerSupabase();

  // Page through tasks (Supabase caps at 1000 rows per request).
  const tasks: TaskRow[] = [];
  const PAGE = 1000;
  let from = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("tasks")
      .select(SELECT_COLUMNS)
      .order("due_date", { ascending: true, nullsFirst: false })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) break;
    tasks.push(...(data as TaskRow[]));
    if (data.length < PAGE) break;
    from += PAGE;
  }

  // Pull all assignee rows separately and join in memory (cheaper than joining server-side
  // for ~2k tasks).
  const assignees: { task_id: string; assignee: string }[] = [];
  let aFrom = 0;
  for (;;) {
    const { data, error } = await supabase
      .from("task_assignees")
      .select("task_id,assignee")
      .range(aFrom, aFrom + PAGE - 1);
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) break;
    assignees.push(...data);
    if (data.length < PAGE) break;
    aFrom += PAGE;
  }

  const byTask = new Map<string, string[]>();
  for (const a of assignees) {
    const list = byTask.get(a.task_id) ?? [];
    list.push(a.assignee);
    byTask.set(a.task_id, list);
  }

  return tasks.map((t) => ({ ...t, assignees: byTask.get(t.task_id) ?? [] }));
}

export async function fetchLastImportAt(): Promise<string | null> {
  const supabase = getServerSupabase();
  const { data, error } = await supabase
    .from("tasks")
    .select("imported_at")
    .order("imported_at", { ascending: false })
    .limit(1);
  if (error) return null;
  return data?.[0]?.imported_at ?? null;
}
