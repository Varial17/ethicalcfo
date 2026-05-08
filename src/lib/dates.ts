import { startOfWeek, endOfWeek, addDays, format, parseISO } from "date-fns";

export const WEEK_STARTS_ON = 1 as const; // Monday

export function weekRange(anchor: Date) {
  const start = startOfWeek(anchor, { weekStartsOn: WEEK_STARTS_ON });
  const end = endOfWeek(anchor, { weekStartsOn: WEEK_STARTS_ON });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return { start, end, days };
}

export function ymd(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function parseYmd(s: string | null | undefined): Date | null {
  if (!s) return null;
  try {
    return parseISO(s);
  } catch {
    return null;
  }
}

export function isOverdue(dueIso: string | null, isDone: boolean): boolean {
  if (isDone || !dueIso) return false;
  const due = new Date(dueIso);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return due < now;
}
