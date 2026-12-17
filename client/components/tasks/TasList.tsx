"use client";

import { useState } from "react";
import { Priority, Task } from "@/types";
import TaskItem from "./TaskItem";
import QuickAdd from "./QuickAdd";
import { useLocalTasks } from "@/hooks/useLocalTasks";

interface TaskListProps {
  initialTasks: Task[];
  projectId: string;
  defaultDueDate?: string | null; // used when the user doesn't pick a date
}

export default function TaskList({ initialTasks, projectId, defaultDueDate = null }: TaskListProps) {

  const { tasks, addTask, toggleTask, deleteTask } = useLocalTasks(initialTasks)

   function handleAdd(title: string, priority: Priority, dueDate: string | null) {
    addTask({ title, priority, dueDate: dueDate ?? defaultDueDate, projectId });
  }
 

  const openTasks = tasks.filter((t) => !t.completedAt);
  const doneTasks = tasks.filter((t) => t.completedAt);

  return (
    <div>
      {openTasks.length === 0 && (
        <p className="py-6 text-sm text-neutral-500">Nothing to do. Enjoy your day!</p>
      )}
      <ul>
        {openTasks.map((task) => (
          <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
        ))}
      </ul>

      <QuickAdd onAdd={handleAdd} />

      {doneTasks.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">
            Completed ({doneTasks.length})
          </h2>
          <ul>
            {doneTasks.map((task) => (
              <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}