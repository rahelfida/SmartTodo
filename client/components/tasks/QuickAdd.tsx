"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Priority } from "@/types";

interface QuickAddProps {
  onAdd: (title: string, priority: Priority, dueDate: string | null) => void;
}

export default function QuickAdd({onAdd}: QuickAddProps){
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState<Priority>(4);
    const [date, setDate] = useState("");

    function reset(){
        setIsOpen(false)
        setTitle('')
        setPriority(4)
        setDate('')
    }

    function handleSubmit(e: React.FormEvent){
        e.preventDefault()
        const trimmed = title.trim();
        if (!trimmed) return;

        const dueDate = date ? new Date(`${date}T00:00:00`).toISOString() : null;
        onAdd(trimmed, priority, dueDate);
        reset();
    }

    if (!isOpen) {
        return (
        <button
            onClick={() => setIsOpen(true)}
            className="mt-3 flex items-center gap-2 text-sm text-neutral-500 hover:text-red-600"
        >
            <Plus size={18} /> Add task
        </button>
        );
    }

     return (
    <form onSubmit={handleSubmit} className="mt-3 rounded-lg border border-neutral-300 p-3">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task name"
        className="w-full text-sm outline-none"
      />
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded border border-neutral-300 px-2 py-1 text-xs"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value) as Priority)}
            className="rounded border border-neutral-300 px-2 py-1 text-xs"
          >
            <option value={1}>P1</option>
            <option value={2}>P2</option>
            <option value={3}>P3</option>
            <option value={4}>P4</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={reset} className="rounded px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            Add task
          </button>
        </div>
      </div>
    </form>
  );
}