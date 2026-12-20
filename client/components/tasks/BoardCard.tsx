"use client";

import clsx from "clsx";
import { Calendar, Check, Trash2 } from "lucide-react";
import { formatDueDate } from "@/lib/date";
import { priorityCircle, priorityName, priorityPill } from "@/lib/priority";
import { Task } from "@/types";
import LabelChip from "./LabelChip";
import SubtaskProgress from "./SubtaskProgress";
import { useTaskDetail } from "./TaskDetailProvider";

interface BoardCardProps {
  task: Task;
  subtasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function BoardCard({ task, subtasks, onToggle, onDelete }: BoardCardProps) {
  const { openTask } = useTaskDetail();
  const completed = task.completedAt !== null;
  const due = task.dueDate ? formatDueDate(task.dueDate) : null;
  const doneSubtasks = subtasks.filter((s) => s.completedAt).length;
  const showPriority = task.priority < 4 && !completed;

  return (
    // The whole card opens the dialog. The checkbox and trash stop the click from reaching it.
    <li
      onClick={() => openTask(task)}
      className={clsx(
        "group cursor-pointer rounded-xl border border-neutral-200/80 bg-white p-3 shadow-sm transition-shadow hover:shadow-md",
        completed && "opacity-70"
      )}
    >
      {task.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {task.labels.map((label) => (
            <LabelChip key={label.id} label={label} />
          ))}
        </div>
      )}

      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          aria-label={completed ? "Mark as not done" : "Mark as done"}
          className={clsx(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            completed ? "border-neutral-300 bg-neutral-300" : priorityCircle[task.priority]
          )}
        >
          {completed && <Check size={12} className="text-white" />}
        </button>

        <div className="min-w-0 flex-1">
          {/* A real button so the keyboard can reach it; its click bubbles up to the card */}
          <button
            type="button"
            className={clsx(
              "block w-full text-left text-sm font-semibold",
              completed ? "text-neutral-400 line-through" : "text-neutral-900"
            )}
          >
            {task.title}
          </button>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{task.description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          aria-label="Delete task"
          className="text-neutral-400 hover:text-red-600 focus:opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {subtasks.length > 0 && (
        <div className="mt-3">
          <SubtaskProgress variant="bar" done={doneSubtasks} total={subtasks.length} />
        </div>
      )}

      {(due || showPriority) && (
        <div className="mt-3 flex items-center justify-between gap-2">
          {due ? (
            <span
              className={clsx(
                "flex items-center gap-1 text-xs",
                due.overdue && !completed ? "text-red-600" : "text-neutral-500"
              )}
            >
              <Calendar size={12} />
              {due.label}
            </span>
          ) : (
            <span />
          )}
          {showPriority && (
            <span
              className={clsx("rounded-md px-2 py-0.5 text-xs font-medium", priorityPill[task.priority])}
            >
              {priorityName[task.priority]}
            </span>
          )}
        </div>
      )}
    </li>
  );
}