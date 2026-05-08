import Link from "next/link";
import { fetchAllTasksWithAssignees } from "@/lib/tasks/queries";
import { weekRange } from "@/lib/dates";
import type { TaskWithAssignees } from "@/types/task";

export const dynamic = "force-dynamic";

type ClientStat = {
  client: string;
  total: number;
  done: number;
  open: number;
  overdue: number;
  dueThisWeek: number;
  completionPct: number;
};

function rollup(tasks: TaskWithAssignees[]): ClientStat[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const { start, end } = weekRange(today);

  const buckets = new Map<string, ClientStat>();
  for (const t of tasks) {
    const client = t.list_name ?? "(no list)";
    let s = buckets.get(client);
    if (!s) {
      s = {
        client,
        total: 0,
        done: 0,
        open: 0,
        overdue: 0,
        dueThisWeek: 0,
        completionPct: 0,
      };
      buckets.set(client, s);
    }
    s.total += 1;
    if (t.is_done) s.done += 1;
    else {
      s.open += 1;
      if (t.due_date) {
        const d = new Date(t.due_date);
        if (d < today) s.overdue += 1;
        if (d >= start && d <= end) s.dueThisWeek += 1;
      }
    }
  }

  for (const s of buckets.values()) {
    s.completionPct = s.total === 0 ? 0 : Math.round((s.done / s.total) * 100);
  }
  return [...buckets.values()].sort((a, b) => b.total - a.total);
}

export default async function ClientsPage() {
  const tasks = await fetchAllTasksWithAssignees();
  const stats = rollup(tasks);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Clients</h1>
        <p className="text-sm text-slate-500">
          One card per client. Click a card to see that client's full task list.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.client}
            href={`/tasks?client=${encodeURIComponent(s.client)}`}
            className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-brand-400 hover:shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="font-medium text-slate-900">{s.client}</div>
              <div className="text-xs text-slate-400">{s.total} tasks</div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-semibold text-brand-700">
                  {s.completionPct}%
                </span>
                <span className="text-xs text-slate-500">complete</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-brand-500"
                  style={{ width: `${s.completionPct}%` }}
                />
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <Stat label="Open" value={s.open} />
              <Stat label="Overdue" value={s.overdue} tone={s.overdue > 0 ? "red" : "slate"} />
              <Stat label="This week" value={s.dueThisWeek} />
            </dl>
          </Link>
        ))}
        {stats.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No tasks yet. Import a CSV to get started.
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "red";
}) {
  const valueClass = tone === "red" ? "text-red-600" : "text-slate-900";
  return (
    <div className="rounded-md bg-slate-50 px-1.5 py-1.5">
      <div className={`text-base font-semibold ${valueClass}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
