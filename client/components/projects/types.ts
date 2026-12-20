import { TaskNode } from "@/lib/task-filters";
import { Priority, Section } from "@/types";

// What both the list and the board need from the project page
export interface ProjectContentProps {
  sections: Section[];
  nodes: TaskNode[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAddTask: (
    sectionId: string | null,
    title: string,
    priority: Priority,
    dueDate: string | null
  ) => Promise<void>;
  onCreateSection: (name: string) => Promise<unknown>;
  onRenameSection: (sectionId: string, name: string) => Promise<unknown>;
  onDeleteSection: (section: Section) => void;
}