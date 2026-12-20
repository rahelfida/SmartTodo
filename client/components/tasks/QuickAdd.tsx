"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Priority } from "@/types";
import { ApiError } from "@/lib/api-error";
import clsx from "clsx";

interface QuickAddProps {
  onAdd: (title: string, priority: Priority, dueDate: string | null) => Promise<void>;
  variant?: "list" | "board";
}

export default function QuickAdd({ onAdd, variant = "list" }: QuickAddProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>(4);
  const [date, setDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setTitle("");
    setPriority(4);
    setDate("");
    setError(null);
    setIsOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const dueDate = date ? new Date(`${date}T00:00:00`).toISOString() : null;
      await onAdd(trimmed, priority, dueDate);
      reset();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not add the task. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

    if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={
          variant === "board"
            ? "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-white/60 py-2.5 text-sm text-neutral-500 hover:border-brand-500 hover:text-brand-600"
            : "mt-3 flex items-center gap-2 text-sm text-neutral-500 hover:text-brand-600"
        }
      >
        <Plus size={18} /> {variant === "board" ? "Add card" : "Add task"}
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={clsx("rounded-xl border border-neutral-300 bg-white p-3", variant === "list" && "mt-3")}>
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task name"
        maxLength={500}
        className="w-full bg-white text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value) as Priority)}
            className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900"
          >
            <option value={1}>P1</option>
            <option value={2}>P2</option>
            <option value={3}>P3</option>
            <option value={4}>P4</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim() || submitting}
            className="rounded bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {submitting ? "Adding..." : "Add task"}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}