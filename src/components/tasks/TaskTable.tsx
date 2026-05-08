"use client";

import { useMemo, useState, useEffect } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import Papa from "papaparse";
import { format } from "date-fns";
import { ArrowUpDown, ExternalLink, Download } from "lucide-react";
import type { TaskWithAssignees } from "@/types/task";
import { isOverdue } from "@/lib/dates";
import { StatusBadge } from "./StatusBadge";
import { PriorityIcon } from "./PriorityIcon";
import { AssigneeAvatars } from "./AssigneeAvatars";
import { TaskDetailDrawer } from "./TaskDetailDrawer";
import {
  applyFilters,
  TaskFilters,
  DEFAULT_FILTERS,
  type Filters,
} from "./TaskFilters";

type Props = {
  tasks: TaskWithAssignees[];
  initialClient?: string;
};

export function TaskTable({ tasks, initialClient }: Props) {
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    clients: initialClient ? [initialClient] : [],
  }));
  const [sorting, setSorting] = useState<SortingState>([
    { id: "due_date", desc: false },
  ]);
  const [active, setActive] = useState<TaskWithAssignees | null>(null);

  // Re-apply initialClient if it changes (e.g. user navigates between client cards).
  useEffect(() => {
    if (initialClient) {
      setFilters((f) => ({ ...f, clients: [initialClient] }));
    }
  }, [initialClient]);

  const filtered = useMemo(() => applyFilters(tasks, filters), [tasks, filters]);

  const columns = useMemo<ColumnDef<TaskWithAssignees>[]>(
    () => [
      {
        accessorKey: "task_name",
        header: "Task",
        cell: ({ row }) => (
          <button
            onClick={() => setActive(row.original)}
            className="text-left line-clamp-2 text-slate-800 hover:text-brand-700"
            title={row.original.task_name}
          >
            {row.original.task_name}
          </button>
        ),
      },
      {
        accessorKey: "list_name",
        header: "Client",
        cell: ({ getValue }) => (
          <span className="text-slate-700">
            {(getValue<string | null>() ?? "—") as string}
          </span>
        ),
      },
      {
        accessorKey: "due_date",
        header: "Due",
        sortingFn: (a, b) => {
          const av = a.original.due_date ? new Date(a.original.due_date).getTime() : Infinity;
          const bv = b.original.due_date ? new Date(b.original.due_date).getTime() : Infinity;
          return av - bv;
        },
        cell: ({ row }) => {
          const t = row.original;
          if (!t.due_date) return <span className="text-xs text-slate-400">—</span>;
          const overdue = isOverdue(t.due_date, t.is_done);
          return (
            <span className={overdue ? "font-medium text-red-600" : "text-slate-700"}>
              {format(new Date(t.due_date), "d MMM")}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => <StatusBadge status={getValue<string | null>() as string | null} />,
      },
      {
        id: "assignees",
        header: "Assignees",
        enableSorting: false,
        cell: ({ row }) => <AssigneeAvatars assignees={row.original.assignees} />,
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ getValue }) => (
          <PriorityIcon priority={getValue<number | null>() as number | null} />
        ),
      },
      {
        id: "link",
        header: "",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.task_link ? (
            <a
              href={row.original.task_link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-slate-400 hover:text-brand-700"
              title="Open in ClickUp"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null,
      },
    ],
    [],
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function downloadCsv() {
    const rows = filtered.map((t) => ({
      "Task ID": t.task_id,
      "Task Name": t.task_name,
      Client: t.list_name ?? "",
      Status: t.status ?? "",
      "Due Date": t.due_date ? format(new Date(t.due_date), "yyyy-MM-dd") : "",
      "Start Date": t.start_date ? format(new Date(t.start_date), "yyyy-MM-dd") : "",
      Priority: t.priority ?? "",
      Assignees: t.assignees.join("; "),
      Space: t.space_name ?? "",
      Location: t.home_location ?? "",
      Link: t.task_link ?? "",
    }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${format(new Date(), "yyyyMMdd-HHmm")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-[280px_1fr] gap-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <TaskFilters rows={tasks} filters={filters} setFilters={setFilters} />
      </div>

      <div className="flex flex-col rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="text-sm text-slate-600">
            <span className="font-medium text-slate-900">{filtered.length.toLocaleString()}</span>{" "}
            of {tasks.length.toLocaleString()} tasks
          </div>
          <button
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((h) => (
                    <th key={h.id} className="border-b border-slate-200 px-4 py-2 text-left font-medium">
                      {h.isPlaceholder ? null : h.column.getCanSort() ? (
                        <button
                          onClick={h.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-slate-700"
                        >
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          <ArrowUpDown className="h-3 w-3 opacity-50" />
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="border-b border-slate-100 px-4 py-2 align-top">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-slate-500">
                    No tasks match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TaskDetailDrawer task={active} onClose={() => setActive(null)} />
    </div>
  );
}
