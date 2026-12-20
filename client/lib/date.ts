export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// How many calendar days from today: 0 = today, 1 = tomorrow, -1 = yesterday
export function daysFromToday(iso: string): number {
  const due = startOfDay(new Date(iso));
  const today = startOfDay(new Date());
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

// "2026-12-17" in the user's LOCAL timezone, used for grouping tasks by day
export function toDateKey(iso: string): string {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function formatDueDate(iso: string): { label: string; overdue: boolean } {
  const diffDays = daysFromToday(iso);

  let label: string;
  if (diffDays === 0) label = "Today";
  else if (diffDays === 1) label = "Tomorrow";
  else
    label = startOfDay(new Date(iso)).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  return { label, overdue: diffDays < 0 };
}

// The last millisecond of today in the user's LOCAL timezone, as an ISO string.
// The server compares dates against this, so "today" means today for the user.
export function endOfToday(): string {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

// The last millisecond of a day in the user's LOCAL timezone: 0 = today, -1 = yesterday, 7 = a week out
export function endOfDay(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

// "2026-12-25" from a date input -> ISO string for local midnight of that day
export function dateInputToIso(value: string): string {
  return new Date(`${value}T00:00:00`).toISOString();
}