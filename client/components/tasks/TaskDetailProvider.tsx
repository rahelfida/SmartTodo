"use client";

import { createContext, useContext, useState } from "react";
import { Task } from "@/types";
import TaskDialog from "./TaskDialog";

interface TaskDetailContextValue {
  openTask: (task: Task) => void;
}

const TaskDetailContext = createContext<TaskDetailContextValue | null>(null);

export default function TaskDetailProvider({ children }: { children: React.ReactNode }) {
  const [task, setTask] = useState<Task | null>(null);

  return (
    <TaskDetailContext.Provider value={{ openTask: setTask }}>
      {children}
      {/* key makes React build a fresh form whenever a different task is opened */}
      {task && <TaskDialog key={task.id} task={task} onClose={() => setTask(null)} />}
    </TaskDetailContext.Provider>
  );
}

export function useTaskDetail() {
  const ctx = useContext(TaskDetailContext);
  if (!ctx) throw new Error("useTaskDetail must be used inside <TaskDetailProvider>");
  return ctx;
}