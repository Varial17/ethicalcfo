import { Flag } from "lucide-react";

const LABELS: Record<number, { label: string; tone: string }> = {
  1: { label: "Urgent", tone: "text-red-600" },
  2: { label: "High", tone: "text-orange-500" },
  3: { label: "Normal", tone: "text-blue-500" },
  4: { label: "Low", tone: "text-slate-400" },
};

export function PriorityIcon({ priority }: { priority: number | null }) {
  if (priority == null) return <span className="text-xs text-slate-300">—</span>;
  const meta = LABELS[priority];
  if (!meta) return <span className="text-xs text-slate-300">—</span>;
  return (
    <span className="inline-flex items-center gap-1" title={meta.label}>
      <Flag className={`h-3.5 w-3.5 ${meta.tone}`} />
      <span className="text-xs text-slate-500">{meta.label}</span>
    </span>
  );
}
