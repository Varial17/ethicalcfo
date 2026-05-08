"use client";

import type { TaskWithAssignees } from "@/types/task";

export type Filters = {
  search: string;
  clients: string[];
  assignee: "any" | "moushumi" | "shabana" | "both" | "unassigned";
  statuses: string[];
  spaces: string[];
  priorities: string[]; // "1".."4" | "none"
  dueFrom: string; // YYYY-MM-DD
  dueTo: string;
  hideDone: boolean;
};

export const DEFAULT_FILTERS: Filters = {
  search: "",
  clients: [],
  assignee: "any",
  statuses: [],
  spaces: [],
  priorities: [],
  dueFrom: "",
  dueTo: "",
  hideDone: false,
};

export function uniqueValues<T>(rows: T[], key: (t: T) => string | null | undefined): string[] {
  const set = new Set<string>();
  for (const r of rows) {
    const v = key(r);
    if (v) set.add(v);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

const PRIORITY_LABELS: Record<string, string> = {
  "1": "Urgent",
  "2": "High",
  "3": "Normal",
  "4": "Low",
  none: "Unset",
};

export function applyFilters(
  rows: TaskWithAssignees[],
  f: Filters,
): TaskWithAssignees[] {
  const q = f.search.trim().toLowerCase();
  const dueFrom = f.dueFrom ? new Date(f.dueFrom).getTime() : null;
  const dueTo = f.dueTo ? new Date(f.dueTo + "T23:59:59").getTime() : null;
  return rows.filter((r) => {
    if (q && !(r.task_name?.toLowerCase().includes(q) || r.task_id.toLowerCase().includes(q))) {
      return false;
    }
    if (f.hideDone && r.is_done) return false;
    if (f.clients.length && !f.clients.includes(r.list_name ?? "")) return false;
    if (f.spaces.length && !f.spaces.includes(r.space_name ?? "")) return false;
    if (f.statuses.length && !f.statuses.includes(r.status ?? "")) return false;
    if (f.priorities.length) {
      const key = r.priority == null ? "none" : String(r.priority);
      if (!f.priorities.includes(key)) return false;
    }
    if (f.assignee !== "any") {
      const hasMou = r.assignees.includes("Moushumi Sikand");
      const hasSha = r.assignees.includes("Shabana Yasmin Ismail");
      if (f.assignee === "moushumi" && !hasMou) return false;
      if (f.assignee === "shabana" && !hasSha) return false;
      if (f.assignee === "both" && !(hasMou && hasSha)) return false;
      if (f.assignee === "unassigned" && r.assignees.length > 0) return false;
    }
    if (dueFrom != null || dueTo != null) {
      if (!r.due_date) return false;
      const d = new Date(r.due_date).getTime();
      if (dueFrom != null && d < dueFrom) return false;
      if (dueTo != null && d > dueTo) return false;
    }
    return true;
  });
}

type Props = {
  rows: TaskWithAssignees[];
  filters: Filters;
  setFilters: (f: Filters) => void;
};

export function TaskFilters({ rows, filters, setFilters }: Props) {
  const clients = uniqueValues(rows, (r) => r.list_name);
  const statuses = uniqueValues(rows, (r) => r.status);
  const spaces = uniqueValues(rows, (r) => r.space_name);

  function toggle(arr: string[], v: string): string[] {
    return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">
          Search
        </label>
        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Task name or ID"
          className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <FilterGroup label="Assignee">
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ["any", "Anyone"],
              ["moushumi", "Moushumi"],
              ["shabana", "Shabana"],
              ["both", "Both"],
              ["unassigned", "Unassigned"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilters({ ...filters, assignee: val })}
              className={`rounded-md border px-2 py-1 text-xs ${
                filters.assignee === val
                  ? "border-brand-500 bg-brand-50 text-brand-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup label="Done">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={filters.hideDone}
            onChange={(e) => setFilters({ ...filters, hideDone: e.target.checked })}
          />
          Hide completed
        </label>
      </FilterGroup>

      <FilterGroup label="Client" count={filters.clients.length}>
        <ChipList
          options={clients}
          selected={filters.clients}
          onToggle={(v) => setFilters({ ...filters, clients: toggle(filters.clients, v) })}
        />
      </FilterGroup>

      <FilterGroup label="Space" count={filters.spaces.length}>
        <ChipList
          options={spaces}
          selected={filters.spaces}
          onToggle={(v) => setFilters({ ...filters, spaces: toggle(filters.spaces, v) })}
        />
      </FilterGroup>

      <FilterGroup label="Status" count={filters.statuses.length}>
        <ChipList
          options={statuses}
          selected={filters.statuses}
          onToggle={(v) => setFilters({ ...filters, statuses: toggle(filters.statuses, v) })}
        />
      </FilterGroup>

      <FilterGroup label="Priority" count={filters.priorities.length}>
        <ChipList
          options={["1", "2", "3", "4", "none"]}
          renderLabel={(o) => PRIORITY_LABELS[o] ?? o}
          selected={filters.priorities}
          onToggle={(v) => setFilters({ ...filters, priorities: toggle(filters.priorities, v) })}
        />
      </FilterGroup>

      <FilterGroup label="Due date">
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.dueFrom}
            onChange={(e) => setFilters({ ...filters, dueFrom: e.target.value })}
            className="w-1/2 rounded-md border border-slate-300 px-2 py-1 text-xs"
          />
          <span className="text-xs text-slate-400">→</span>
          <input
            type="date"
            value={filters.dueTo}
            onChange={(e) => setFilters({ ...filters, dueTo: e.target.value })}
            className="w-1/2 rounded-md border border-slate-300 px-2 py-1 text-xs"
          />
        </div>
      </FilterGroup>

      <button
        onClick={() => setFilters(DEFAULT_FILTERS)}
        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
      >
        Reset filters
      </button>
    </div>
  );
}

function FilterGroup({
  label,
  count,
  children,
}: {
  label: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {label}
        </span>
        {count ? (
          <span className="rounded-full bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-800">
            {count}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function ChipList({
  options,
  selected,
  onToggle,
  renderLabel,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  renderLabel?: (v: string) => string;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            onClick={() => onToggle(o)}
            className={`rounded-full border px-2 py-0.5 text-xs ${
              on
                ? "border-brand-500 bg-brand-100 text-brand-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {renderLabel?.(o) ?? o}
          </button>
        );
      })}
    </div>
  );
}
