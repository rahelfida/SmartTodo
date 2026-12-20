"use client";

import clsx from "clsx";
import { Calendar, Check, ListChecks, Trash2 } from "lucide-react";
import { formatDueDate } from "@/lib/date";
import { priorityCircle } from "@/lib/priority";
import { Task } from "@/types";
import { useTaskDetail } from "./TaskDetailProvider";

interface TaskItemProps {
  task: Task;
  subtasks?: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, subtasks = [], onToggle, onDelete }: TaskItemProps) {
  const { openTask } = useTaskDetail();
  const completed = task.completedAt !== null;
  const due = task.dueDate ? formatDueDate(task.dueDate) : null;
  const doneSubtasks = subtasks.filter((s) => s.completedAt).length;

  return (
    <li>
      <div className="group flex items-start gap-3 border-b border-neutral-100 py-3">
        <button
          onClick={() => onToggle(task.id)}
          aria-label={completed ? "Mark as not done" : "Mark as done"}
          className={clsx(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            completed ? "border-neutral-300 bg-neutral-300" : priorityCircle[task.priority]
          )}
        >
          {completed && <Check size={12} className="text-white" />}
        </button>

        <div
          role="button"
          tabIndex={0}
          onClick={() => openTask(task)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openTask(task);
            }
          }}
          className="min-w-0 flex-1 cursor-pointer rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
        >
          <p className={clsx("text-sm", completed && "text-neutral-400 line-through")}>
            {task.title}
          </p>
          {task.description && (
            <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">{task.description}</p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
            {subtasks.length > 0 && (
              <span className="flex items-center gap-1 text-neutral-500">
                <ListChecks size={12} />
                {doneSubtasks}/{subtasks.length}
              </span>
            )}
            {due && (
              <span
                className={clsx(
                  "flex items-center gap-1",
                  due.overdue && !completed ? "text-red-600" : "text-neutral-500"
                )}
              >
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
          className="text-neutral-400 opacity-0 transition-opacity hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {subtasks.length > 0 && (
        <ul className="ml-8">
          {subtasks.map((s) => (
            <TaskItem key={s.id} task={s} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </li>
  );
}