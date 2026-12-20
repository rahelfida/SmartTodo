import { Task } from "@/types";
import { daysFromToday, formatDueDate, toDateKey } from "./date";

export const isOpen = (t: Task) => t.completedAt === null;

// Due today or earlier (overdue tasks show up in Today, like Todoist)
export function todayTasks(tasks: Task[]): Task[] {
  return tasks
    .filter((t) => t.dueDate !== null && daysFromToday(t.dueDate) <= 0)
    .sort((a, b) => a.priority - b.priority);
}

// Due after today, still open
export function upcomingTasks(tasks: Task[]): Task[] {
  return tasks.filter(
    (t) => isOpen(t) && t.dueDate !== null && daysFromToday(t.dueDate) > 0
  );
}

export interface DayGroup {
  key: string;
  label: string;
  tasks: Task[];
}

export function groupByDay(tasks: Task[]): DayGroup[] {
  const groups = new Map<string, Task[]>();

  for (const task of tasks) {
    if (!task.dueDate) continue;
    const key = toDateKey(task.dueDate);
    groups.set(key, [...(groups.get(key) ?? []), task]);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b)) // "2026-12-18" sorts correctly as text
    .map(([key, items]) => ({
      key,
      label: formatDueDate(items[0].dueDate!).label,
      tasks: items,
    }));
}

export interface TaskNode {
  task: Task;
  subtasks: Task[];
}

// Turns the server's flat list into parents with their subtasks nested.
// A subtask whose parent isn't in the list becomes a top-level entry itself.
export function nestTasks(tasks: Task[]): TaskNode[] {
  const ids = new Set(tasks.map((t) => t.id));
  const children = new Map<string, Task[]>();

  for (const t of tasks) {
    if (t.parentId && ids.has(t.parentId)) {
      children.set(t.parentId, [...(children.get(t.parentId) ?? []), t]);
    }
  }

  return tasks
    .filter((t) => !t.parentId || !ids.has(t.parentId))
    .map((t) => ({ task: t, subtasks: children.get(t.id) ?? [] }));
}