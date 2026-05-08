import { fetchAllTasksWithAssignees } from "@/lib/tasks/queries";
import { WeekGrid } from "@/components/week/WeekGrid";

export const dynamic = "force-dynamic";

export default async function WeekPage() {
  const tasks = await fetchAllTasksWithAssignees();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Week at a glance</h1>
        <p className="text-sm text-slate-500">
          Tasks due Mon–Sun, plus anything overdue. Switch between staff to plan coverage.
        </p>
      </div>
      <WeekGrid tasks={tasks} />
    </div>
  );
}
