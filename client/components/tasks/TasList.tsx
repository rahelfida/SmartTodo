"use client";

import { useState } from "react";
import { Priority, Task } from "@/types";
import TaskItem from "./TaskItem";
import QuickAdd from "./QuickAdd";

interface TaskListProps {
  initialTasks: Task[];
  projectId: string;
}

export default function TaskList({ initialTasks, projectId }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  function addTask(title: string, priority: Priority, dueDate: string | null) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      projectId,
      sectionId: null,
      parentId: null,
      title,
      description: "",
      priority,
      dueDate,
      completedAt: null,
      labels: [],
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

      <QuickAdd onAdd={addTask} />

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