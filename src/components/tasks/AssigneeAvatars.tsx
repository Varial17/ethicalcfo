function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

const PALETTE = [
  "bg-brand-200 text-brand-800",
  "bg-emerald-200 text-emerald-800",
  "bg-amber-200 text-amber-800",
  "bg-sky-200 text-sky-800",
  "bg-rose-200 text-rose-800",
];

function colorFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}

export function AssigneeAvatars({ assignees }: { assignees: string[] }) {
  if (!assignees.length) {
    return <span className="text-xs text-slate-400">Unassigned</span>;
  }
  return (
    <div className="flex items-center -space-x-1.5">
      {assignees.map((a) => (
        <span
          key={a}
          title={a}
          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ring-2 ring-white ${colorFor(a)}`}
        >
          {initials(a)}
        </span>
      ))}
    </div>
  );
}
