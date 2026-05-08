import { UploadForm } from "@/components/import/UploadForm";

export const dynamic = "force-dynamic";

export default function ImportPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Import CSV</h1>
        <p className="text-sm text-slate-500">
          Upload the latest export from ClickUp. Existing tasks update in place; new ones are
          added. Old tasks are kept for history.
        </p>
      </div>
      <UploadForm />
      <div className="rounded-md border border-slate-200 bg-white p-4 text-xs text-slate-500">
        <div className="mb-1 font-medium text-slate-700">Where to get the CSV</div>
        ClickUp → workspace → ⋯ menu → Export → choose CSV. Make sure all columns are included
        (Task ID, Status, Assignees, Due Date, etc.).
      </div>
    </div>
  );
}
