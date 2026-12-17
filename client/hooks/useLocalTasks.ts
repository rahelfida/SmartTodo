import { useState } from "react";
import { Priority, Task } from "@/types";

export interface NewTaskInput {
  title: string;
  priority: Priority;
  dueDate: string | null;
  projectId: string;
}

/*
    This is a custom React hook (useLocalTasks) that manages your to-do list state in memory
    and exposes functions to add, toggle, and delete tasks.
*/

export function useLocalTasks(initialTasks: Task[]) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  function addTask(input: NewTaskInput) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      sectionId: null,
      parentId: null,
      description: "",
      completedAt: null,
      labels: [],
      ...input,
    };
    setTasks((prev) => [...prev, newTask]);
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, completedAt: t.completedAt ? null : new Date().toISOString() }
          : t
      )
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return { tasks, addTask, toggleTask, deleteTask };
}