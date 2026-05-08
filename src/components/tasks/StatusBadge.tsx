type Props = { status: string | null };

const TONE: Record<string, string> = {
  done: "bg-emerald-100 text-emerald-800",
  complete: "bg-emerald-100 text-emerald-800",
  "to do": "bg-slate-200 text-slate-700",
  "welcome gift": "bg-amber-100 text-amber-800",
  "onboarding call": "bg-amber-100 text-amber-800",
  "team assignment": "bg-amber-100 text-amber-800",
  "new customer": "bg-amber-100 text-amber-800",
  "onboarding questionnaire": "bg-amber-100 text-amber-800",
};

export function StatusBadge({ status }: Props) {
  if (!status) return <span className="text-xs text-slate-400">—</span>;
  const tone = TONE[status.toLowerCase()] ?? "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      {status}
    </span>
  );
}
