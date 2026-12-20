"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, Plus, Trash2 } from "lucide-react";
import { useTasks } from "@/hooks/useTasks";
import { getErrorMessage } from "@/lib/api-error";
import { subtaskView } from "@/lib/task-views";

export default function SubtaskSection({ parentId }: { parentId: string }) {
  const { tasks, isLoading, error, addTask, toggleTask, deleteTask, actionError } = useTasks(
    subtaskView(parentId)
  );
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  async function handleAdd() {
    const trimmed = title.trim();
    if (!trimmed || adding) return;

    setAdding(true);
    setAddError(null);
    try {
      await addTask({ title: trimmed, parentId });
      setTitle("");
    } catch (err) {
      setAddError(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-neutral-600">
        Subtasks <span className="font-normal text-neutral-400">(saved instantly)</span>
      </span>

      {isLoading && <p className="text-xs text-neutral-500">Loading...</p>}
      {error && <p className="text-xs text-red-600">Couldn&apos;t load subtasks.</p>}

      <ul>
        {tasks.map((task) => {
          const done = task.completedAt !== null;
          return (
            <li key={task.id} className="flex items-center gap-2 py-1.5">
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                aria-label={done ? "Mark subtask as not done" : "Mark subtask as done"}
                className={clsx(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                  done ? "border-neutral-300 bg-neutral-300" : "border-neutral-400"
                )}
              >
                {done && <Check size={10} className="text-white" />}
              </button>
              <span
                className={clsx(
                  "min-w-0 flex-1 truncate text-sm",
                  done && "text-neutral-400 line-through"
                )}
              >
                {task.title}
              </span>
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label="Delete subtask"
                className="text-neutral-400 hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-1 flex items-center gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // otherwise Enter would submit the whole task form
              void handleAdd();
            }
          }}
          placeholder="Add a subtask"
          maxLength={500}
          className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-brand-500"
        />
        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={!title.trim() || adding}
          className="flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {(addError || actionError) && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {addError ?? "That change couldn't be saved, so it was undone."}
        </p>
      )}
    </div>
  );
}