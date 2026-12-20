import { Task } from "@/types";
import { endOfToday } from "./date";
import { TaskQuery } from "./tasks-api";

export type ViewName = "inbox" | "today" | "upcoming";

export interface TaskView {
  key: string;
  getQuery: () => TaskQuery;          // evaluated at fetch time, so "today" is always current
  showCompleted: boolean;
  sort?: (a: Task, b: Task) => number;
  newTask: () => { projectId: string; dueDate: string | null }; // defaults for QuickAdd
}

export const views: Record<ViewName, TaskView> = {
  inbox: {
    key: "inbox",
    getQuery: () => ({ projectId: "inbox", status: "all" }),
    showCompleted: true,
    newTask: () => ({ projectId: "inbox", dueDate: null }),
  },
  today: {
    key: "today",
    // Everything due by the end of today, including overdue tasks
    getQuery: () => ({ status: "open", dueBy: endOfToday() }),
    showCompleted: false,
    sort: (a, b) => a.priority - b.priority,
    newTask: () => ({ projectId: "inbox", dueDate: new Date().toISOString() }),
  },
  upcoming: {
    key: "upcoming",
    getQuery: () => ({ status: "open", dueAfter: endOfToday() }),
    showCompleted: false,
    newTask: () => ({ projectId: "inbox", dueDate: null }),
  },
};

export function projectView(projectId: string): TaskView {
  return {
    key: `project-${projectId}`,
    getQuery: () => ({ projectId, status: "all" }),
    showCompleted: true,
    newTask: () => ({ projectId, dueDate: null }),
  };
}