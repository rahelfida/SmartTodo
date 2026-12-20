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
export interface LabelWithCount extends Label {
  openTaskCount: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  isInbox: boolean;
  isFavorite: boolean;
  position: number;
  openTaskCount: number;
}

export interface Section {
  id: string;
  projectId: string;
  name: string;
  position: number;
}

export interface ProjectDetail extends Project {
  sections: Section[];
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