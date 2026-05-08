import { fetchAllTasksWithAssignees } from "@/lib/tasks/queries";
import { EmployeesView } from "@/components/employees/EmployeesView";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const tasks = await fetchAllTasksWithAssignees();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">By employee</h1>
        <p className="text-sm text-slate-500">
          Open workload split between Moushumi and Shabana. Tasks shared by both are tagged.
        </p>
      </div>
      <EmployeesView tasks={tasks} />
    </div>
  );
}
