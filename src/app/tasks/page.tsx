import { fetchAllTasksWithAssignees } from "@/lib/tasks/queries";
import { TaskTable } from "@/components/tasks/TaskTable";

export const dynamic = "force-dynamic";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: { client?: string };
}) {
  const tasks = await fetchAllTasksWithAssignees();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">All tasks</h1>
        <p className="text-sm text-slate-500">
          Sort, filter, and drill into the full task list across every client.
        </p>
      </div>
      <TaskTable tasks={tasks} initialClient={searchParams.client} />
    </div>
  );
}
