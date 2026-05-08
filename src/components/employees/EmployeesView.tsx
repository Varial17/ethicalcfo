"use client";

import { useMemo, useState } from "react";
import type { TaskWithAssignees } from "@/types/task";
import { EmployeePanel } from "./EmployeePanel";

const MOUSHUMI = "Moushumi Sikand";
const SHABANA = "Shabana Yasmin Ismail";

export function EmployeesView({ tasks }: { tasks: TaskWithAssignees[] }) {
  const [client, setClient] = useState<string | null>(null);

  const clients = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      if (t.list_name && (t.assignees.includes(MOUSHUMI) || t.assignees.includes(SHABANA))) {
        set.add(t.list_name);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Filter by client:
        </span>
        <button
          onClick={() => setClient(null)}
          className={`rounded-full border px-2.5 py-0.5 text-xs ${
            client === null
              ? "border-brand-500 bg-brand-100 text-brand-800"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          All
        </button>
        {clients.map((c) => (
          <button
            key={c}
            onClick={() => setClient(c === client ? null : c)}
            className={`rounded-full border px-2.5 py-0.5 text-xs ${
              client === c
                ? "border-brand-500 bg-brand-100 text-brand-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <EmployeePanel name={MOUSHUMI} tasks={tasks} partner={SHABANA} clientFilter={client} />
        <EmployeePanel name={SHABANA} tasks={tasks} partner={MOUSHUMI} clientFilter={client} />
      </div>
    </div>
  );
}
