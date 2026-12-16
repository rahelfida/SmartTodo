function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function formatDueDate(iso: string): { label: string; overdue: boolean } {
  const due = startOfDay(new Date(iso));
  const today = startOfDay(new Date());

  // Calculates day difference between today & due date of the Task
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86_400_000);

  let label: string;
  if (diffDays === 0) label = "Today";
  else if (diffDays === 1) label = "Tomorrow";
  else label = due.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return { label, overdue: diffDays < 0 };
}