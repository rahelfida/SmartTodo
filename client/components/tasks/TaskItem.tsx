"use client"

import clsx from "clsx";
import { Calendar, Check, Trash2 } from "lucide-react";
import { Priority, Task } from "@/types";
import { formatDueDate } from "@/lib/date";

const priorityStyles: Record<Priority, string> = {
  1: "border-red-500 bg-red-50",
  2: "border-orange-500 bg-orange-50",
  3: "border-blue-500 bg-blue-50",
  4: "border-neutral-400",
};

interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void; // callback for completion
    onDelete: (id: string) => void; // callback for deletion
}

// condition ? expressionIfTrue : expressionIfFalse

export default function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const completed = task.completedAt !== null;
  const due = task.dueDate ? formatDueDate(task.dueDate) : null;

  return (

    <li className="group flex items-start gap-3 border-b border-neutral-100 py-3">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={completed ? "Mark as not done" : "Mark as done"}
        className={clsx(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          completed ? "border-neutral-300 bg-neutral-300" : priorityStyles[task.priority]
        )}
      >
        {completed && <Check size={12} className="text-white" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={clsx("text-sm", completed && "text-neutral-400 line-through")}>
          {task.title}
        </p>
        {task.description && (
          <p className="mt-0.5 text-xs text-neutral-500">{task.description}</p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
          {due && (
            <span className={clsx("flex items-center gap-1", due.overdue && !completed ? "text-red-600" : "text-neutral-500")}>
              <Calendar size={12} />
              {due.label}
            </span>
          )}
          {task.labels.map((label) => (
            <span key={label.id} style={{ color: label.color }}>
              @{label.name}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={() => onDelete(task.id)}
        aria-label="Delete task"
        className="text-neutral-400 opacity-0 transition-opacity hover:text-red-600 group-hover:opacity-100"
      >
        <Trash2 size={16} />
      </button>
    </li>
    
  );
}