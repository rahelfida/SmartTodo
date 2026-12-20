import { Priority, Task } from "@/types";
import { endOfToday, endOfDay } from "./date";
import { TaskQuery } from "./tasks-api";

export type ViewName = "inbox" | "today" | "upcoming";

export interface SearchFilters {
  q: string;
  priority: string;
  labelId: string;
  due: string;
  status: string;
}

export interface TaskView {
  key: string;
  getQuery: () => TaskQuery;          // evaluated at fetch time, so "today" is always current
  showCompleted: boolean;
  sort?: (a: Task, b: Task) => number;
  newTask: () => { projectId: string; dueDate: string | null; labelIds?: string[] }; // defaults for QuickAdd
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

export function labelView(labelId: string): TaskView {
  return {
    key: `label-${labelId}`,
    getQuery: () => ({ labelId, status: "open" }),
    showCompleted: false,
    // A task added from a label's page goes to the Inbox and gets that label
    newTask: () => ({ projectId: "inbox", dueDate: null, labelIds: [labelId] }),
  };
}

export function subtaskView(parentId: string): TaskView {
  return {
    key: `subtasks-${parentId}`,
    getQuery: () => ({ parentId, status: "all" }),
    showCompleted: true,
    newTask: () => ({ projectId: "inbox", dueDate: null }), // unused: subtasks are created with a parentId
  };
}

export function searchView(f: SearchFilters): TaskView {
  return {
    // The key changes with every filter combination, so each gets its own cache entry
    key: `search:${f.q}|${f.priority}|${f.labelId}|${f.due}|${f.status}`,
    getQuery: () => {
      const query: TaskQuery = { status: f.status as "open" | "done" | "all" };
      if (f.q) query.q = f.q;
      if (f.priority) query.priority = Number(f.priority) as Priority;
      if (f.labelId) query.labelId = f.labelId;

      switch (f.due) {
        case "overdue":
          query.dueBy = endOfDay(-1); // due on or before the end of yesterday
          break;
        case "today":
          query.dueAfter = endOfDay(-1);
          query.dueBy = endOfDay(0);
          break;
        case "week":
          query.dueAfter = endOfDay(0);
          query.dueBy = endOfDay(7);
          break;
        case "none":
          query.noDate = "true";
          break;
      }
      return query;
    },
    showCompleted: true,
    newTask: () => ({ projectId: "inbox", dueDate: null }), // unused: search has no quick-add
  };
}