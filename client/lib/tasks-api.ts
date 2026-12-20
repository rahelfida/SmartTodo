import { Priority, Task } from "@/types";
import { api } from "./api";

export interface TaskQuery {
  projectId?: string;
  status?: "open" | "done" | "all";
  dueBy?: string;
  dueAfter?: string;
  labelId?: string;
  parentId?: string;
  q?: string;
  priority?: Priority;
  noDate?: "true";
}

export interface CreateTaskInput {
  title: string;
  priority?: Priority;
  dueDate?: string | null;
  description?: string;
  projectId?: string; // "inbox" or a project id
  sectionId?: string | null;
  labelIds?: string[];
   parentId?: string; 
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  projectId?: string;
  sectionId?: string | null;
  labelIds?: string[];
   parentId?: string; 

}

export async function listTasks(query: TaskQuery = {}): Promise<Task[]> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === "") continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  const data = await api<{ tasks: Task[] }>(`/tasks${qs ? `?${qs}` : ""}`);
  return data.tasks;
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const data = await api<{ task: Task }>("/tasks", { method: "POST", body: input });
  return data.task;
}

export async function updateTask(id: string, patch: UpdateTaskInput): Promise<Task> {
  const data = await api<{ task: Task }>(`/tasks/${id}`, { method: "PATCH", body: patch });
  return data.task;
}

export async function completeTask(id: string): Promise<Task> {
  const data = await api<{ task: Task }>(`/tasks/${id}/complete`, { method: "POST" });
  return data.task;
}

export async function reopenTask(id: string): Promise<Task> {
  const data = await api<{ task: Task }>(`/tasks/${id}/reopen`, { method: "POST" });
  return data.task;
}

export async function deleteTask(id: string): Promise<void> {
  await api<void>(`/tasks/${id}`, { method: "DELETE" });
}