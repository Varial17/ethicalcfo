"use client";

import { useMemo, useState } from "react";
import { addDays, format, startOfDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TaskWithAssignees } from "@/types/task";
import { weekRange, ymd } from "@/lib/dates";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";

const CLIENT_PALETTE: Record<string, string> = {};
const TONES = [
  "bg-brand-100 text-brand-800 border-brand-200",
  "bg-emerald-100 text-emerald-800 border-emerald-200",
  "bg-amber-100 text-amber-800 border-amber-200",
  "bg-sky-100 text-sky-800 border-sky-200",
  "bg-rose-100 text-rose-800 border-rose-200",
  "bg-indigo-100 text-indigo-800 border-indigo-200",
  "bg-teal-100 text-teal-800 border-teal-200",
  "bg-orange-100 text-orange-800 border-orange-200",
  "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200",
  "bg-lime-100 text-lime-800 border-lime-200",
];
function clientTone(client: string | null): string {
  if (!client) return "bg-slate-100 text-slate-700 border-slate-200";
  if (CLIENT_PALETTE[client]) return CLIENT_PALETTE[client];
  let h = 0;
  for (let i = 0; i < client.length; i++) h = (h * 31 + client.charCodeAt(i)) | 0;
  const tone = TONES[Math.abs(h) % TONES.length];
  CLIENT_PALETTE[client] = tone;
  return tone;
}

type Props = { tasks: TaskWithAssignees[] };

export function WeekGrid({ tasks }: Props) {
  const today = startOfDay(new Date());
  const [anchor, setAnchor] = useState(today);
  const [assigneeFilter, setAssigneeFilter] = useState<"any" | "moushumi" | "shabana">("any");
  const [active, setActive] = useState<TaskWithAssignees | null>(null);

  const { start, days, end } = useMemo(() => weekRange(anchor), [anchor]);

  const filteredTasks = useMemo(() => {
    if (assigneeFilter === "any") return tasks;
    const target = assigneeFilter === "moushumi" ? "Moushumi Sikand" : "Shabana Yasmin Ismail";
    return tasks.filter((t) => t.assignees.includes(target));
  }, [tasks, assigneeFilter]);

  const overdue = useMemo(
    () =>
      filteredTasks
        .filter((t) => !t.is_done && t.due_date && new Date(t.due_date) < today)
        .sort((a, b) => +new Date(a.due_date!) - +new Date(b.due_date!)),
    [filteredTasks, today],
  );

  const noDueCount = filteredTasks.filter((t) => !t.due_date && !t.is_done).length;

  const byDay = useMemo(() => {
    const map = new Map<string, TaskWithAssignees[]>();
    for (const day of days) map.set(ymd(day), []);
    for (const t of filteredTasks) {
      if (!t.due_date) continue;
      const key = ymd(new Date(t.due_date));
      if (map.has(key)) map.get(key)!.push(t);
    }
    return map;
  }, [filteredTasks, days]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAnchor(addDays(anchor, -7))}
            className="rounded-md border border-slate-200 bg-white p-1.5 hover:bg-slate-50"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setAnchor(today)}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            Today
          </button>
          <button
            onClick={() => setAnchor(addDays(anchor, 7))}
            className="rounded-md border border-slate-200 bg-white p-1.5 hover:bg-slate-50"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-2 text-sm text-slate-600">
            {format(start, "d MMM")} – {format(end, "d MMM yyyy")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {(
            [
              ["any", "Everyone"],
              ["moushumi", "Moushumi"],
              ["shabana", "Shabana"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setAssigneeFilter(val)}
              className={`rounded-md border px-2.5 py-1 text-xs ${
                assigneeFilter === val
                  ? "border-brand-500 bg-brand-50 text-brand-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {overdue.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-700">
            Overdue · {overdue.length}
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {overdue.slice(0, 24).map((t) => (
              <TaskChip key={t.task_id} task={t} onClick={() => setActive(t)} />
            ))}
            {overdue.length > 24 && (
              <div className="text-xs text-red-700">…and {overdue.length - 24} more</div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const isToday = ymd(d) === ymd(today);
          const list = byDay.get(ymd(d)) ?? [];
          return (
            <div
              key={ymd(d)}
              className={`rounded-lg border bg-white ${
                isToday ? "border-brand-500" : "border-slate-200"
              }`}
            >
              <div
                className={`border-b px-2 py-1.5 text-xs ${
                  isToday
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                <div className="font-medium uppercase tracking-wide">
                  {format(d, "EEE")}
                </div>
                <div className={`text-base font-semibold ${isToday ? "text-brand-700" : "text-slate-900"}`}>
                  {format(d, "d MMM")}
                </div>
                <div className="text-[10px] text-slate-500">
                  {list.length === 0 ? "—" : `${list.length} task${list.length === 1 ? "" : "s"}`}
                </div>
              </div>
              <div className="space-y-1 p-2">
                {list.map((t) => (
                  <TaskChip key={t.task_id} task={t} onClick={() => setActive(t)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-slate-500">
        {noDueCount > 0
          ? `${noDueCount} open task${noDueCount === 1 ? "" : "s"} have no due date and aren't shown above.`
          : "All open tasks have due dates."}
      </div>

      <TaskDetailDrawer task={active} onClose={() => setActive(null)} />
    </div>
  );
}

function TaskChip({
  task,
  onClick,
}: {
  task: TaskWithAssignees;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`block w-full rounded-md border px-2 py-1 text-left text-xs ${clientTone(task.list_name)} ${
        task.is_done ? "opacity-50 line-through" : ""
      }`}
      title={task.task_name}
    >
      <div className="line-clamp-2">{task.task_name}</div>
      {task.list_name && (
        <div className="mt-0.5 text-[10px] opacity-80">{task.list_name}</div>
      )}
    </button>
  );
}
