"use client";

import type { TaskWithAssignees } from "@/types/task";
import { format } from "date-fns";
import { ExternalLink, X } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { PriorityIcon } from "./PriorityIcon";
import { AssigneeAvatars } from "./AssigneeAvatars";

function fmt(d: string | null) {
  if (!d) return "—";
  return format(new Date(d), "d MMM yyyy");
}

export function TaskDetailDrawer({
  task,
  onClose,
}: {
  task: TaskWithAssignees | null;
  onClose: () => void;
}) {
  if (!task) return null;
  return (
    <div className="fixed inset-0 z-40">
      <div
        className="absolute inset-0 bg-slate-900/30"
        onClick={onClose}
        aria-hidden
      />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl">
        <header className="flex items-start justify-between border-b border-slate-200 p-5">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              {task.list_name ?? "—"}
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              {task.task_name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <StatusBadge status={task.status} />
            </Field>
            <Field label="Priority">
              <PriorityIcon priority={task.priority} />
            </Field>
            <Field label="Due date">{fmt(task.due_date)}</Field>
            <Field label="Start date">{fmt(task.start_date)}</Field>
            <Field label="Created">{fmt(task.date_created)}</Field>
            <Field label="Space">{task.space_name ?? "—"}</Field>
          </div>
          <Field label="Assignees">
            <AssigneeAvatars assignees={task.assignees} />
          </Field>
          {task.home_location && (
            <Field label="Location">
              <span className="text-slate-600">{task.home_location}</span>
            </Field>
          )}
          {task.task_content && (
            <Field label="Description">
              <p className="whitespace-pre-wrap text-slate-700">
                {task.task_content}
              </p>
            </Field>
          )}
        </div>
        {task.task_link && (
          <footer className="border-t border-slate-200 p-4">
            <a
              href={task.task_link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-brand-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-800"
            >
              Open in ClickUp <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </footer>
        )}
      </aside>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 text-xs uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div>{children}</div>
    </div>
  );
}
