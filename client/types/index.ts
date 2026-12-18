export type Priority = 1 | 2 | 3 | 4

export interface User {
  id: string;
  name: string;
  email: string
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  isInbox: boolean;
}

export interface Task {
    id: string;
    projectId: string;
    sectionId: string | null;
    parentId: string | null;
    title: string;
    description: string;
    priority: Priority;
    dueDate: string | null;    // ISO string; JSON has no Date type
    completedAt: string | null; // null means still open
    labels: Label[];
}