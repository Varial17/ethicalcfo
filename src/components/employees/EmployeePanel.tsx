"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import type { TaskWithAssignees } from "@/types/task";
import { isOverdue } from "@/lib/dates";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";

type Props = {
  name: string;
  tasks: TaskWithAssignees[];
  partner: string; // the other staff member (for shared-task detection)
  clientFilter: string | null;
};

export function EmployeePanel({ name, tasks, partner, clientFilter }: Props) {
  const [active, setActive] = useState<TaskWithAssignees | null>(null);

  const mine = useMemo(
    () => tasks.filter((t) => t.assignees.includes(name)),
    [tasks, name],
  );

  const filtered = useMemo(
    () => (clientFilter ? mine.filter((t) => t.list_name === clientFilter) : mine),
    [mine, clientFilter],
  );

  const open = filtered.filter((t) => !t.is_done);
  const done = filtered.filter((t) => t.is_done);
  const overdue = open.filter((t) => isOverdue(t.due_date, false));
  const completionPct = filtered.length === 0 ? 0 : Math.round((done.length / filtered.length) * 100);

  // Group OPEN tasks by client.
  const grouped = useMemo(() => {
    const map = new Map<string, TaskWithAssignees[]>();
    for (const t of open) {
      const k = t.list_name ?? "(no list)";
      const list = map.get(k) ?? [];
      list.push(t);
      map.set(k, list);
    }
    return [...map.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .map(([client, items]) => ({
        client,
        items: items.sort((a, b) => {
          const av = a.due_date ? +new Date(a.due_date) : Infinity;
          const bv = b.due_date ? +new Date(b.due_date) : Infinity;
          return av - bv;
        }),
      }));
  }, [open]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <header className="border-b border-slate-200 p-4">
        <div className="text-sm uppercase tracking-wide text-slate-500">Staff</div>
        <h2 className="text-lg font-semibold text-slate-900">{name}</h2>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Open" value={open.length} />
          <Stat
            label="Overdue"
            value={overdue.length}
            tone={overdue.length > 0 ? "red" : "slate"}
          />
          <Stat label="% complete" value={`${completionPct}%`} tone="brand" />
        </dl>
      </header>

      <div className="max-h-[calc(100vh-260px)] overflow-y-auto p-3">
        {grouped.length === 0 ? (
          <div className="px-2 py-8 text-center text-sm text-slate-500">
            No open tasks {clientFilter ? `for ${clientFilter}` : "in this view"}.
          </div>
        ) : (
          grouped.map((g) => (
            <div key={g.client} className="mb-4">
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {g.client}
                </span>
                <span className="text-xs text-slate-400">{g.items.length}</span>
              </div>
              <ul className="space-y-1">
                {g.items.map((t) => {
                  const shared = t.assignees.includes(partner);
                  return (
                    <li key={t.task_id}>
                      <button
                        onClick={() => setActive(t)}
                        className="flex w-full items-start justify-between gap-2 rounded-md border border-slate-100 bg-white px-2 py-1.5 text-left text-sm hover:bg-slate-50"
                      >
                        <span className="flex-1 line-clamp-2 text-slate-800">
                          {t.task_name}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {shared && (
                            <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-medium text-brand-800">
                              Shared
                            </span>
                          )}
                          {t.due_date && (
                            <span
                              className={`text-xs ${
                                isOverdue(t.due_date, t.is_done)
                                  ? "font-medium text-red-600"
                                  : "text-slate-500"
                              }`}
                            >
                              {format(new Date(t.due_date), "d MMM")}
                            </span>
                          )}
                          <StatusBadge status={t.status} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      <TaskDetailDrawer task={active} onClose={() => setActive(null)} />
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number | string;
  tone?: "slate" | "red" | "brand";
}) {
  const cls =
    tone === "red"
      ? "text-red-600"
      : tone === "brand"
        ? "text-brand-700"
        : "text-slate-900";
  return (
    <div className="rounded-md bg-slate-50 px-2 py-1.5">
      <div className={`text-xl font-semibold ${cls}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
