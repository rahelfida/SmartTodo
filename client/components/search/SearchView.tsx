"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Search } from "lucide-react";
import TaskItem from "@/components/tasks/TaskItem";
import { ActionError, TasksError, TasksLoading } from "@/components/tasks/TaskStates";
import { useLabels } from "@/hooks/useLabels";
import { useTasks } from "@/hooks/useTasks";
import { PRIORITIES, priorityChip } from "@/lib/priority";
import { nestTasks } from "@/lib/task-filters";
import { searchView } from "@/lib/task-views";

const DUE_OPTIONS = [
  { value: "", label: "Any date" },
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Today" },
  { value: "week", label: "Next 7 days" },
  { value: "none", label: "No date" },
];

const STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "done", label: "Completed" },
  { value: "all", label: "All" },
];

const selectClass =
  "rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 outline-none focus:border-brand-500";

export default function SearchView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { labels, isLoading: labelsLoading } = useLabels();

  // The URL is the single source of truth. Anything invalid is ignored instead of sent to the API.
  const q = params.get("q") ?? "";
  const rawPriority = params.get("priority") ?? "";
  const priority = ["1", "2", "3", "4"].includes(rawPriority) ? rawPriority : "";
  const rawDue = params.get("due") ?? "";
  const due = DUE_OPTIONS.some((o) => o.value === rawDue) ? rawDue : "";
  const rawStatus = params.get("status") ?? "open";
  const status = STATUS_OPTIONS.some((o) => o.value === rawStatus) ? rawStatus : "open";
  const rawLabel = params.get("label") ?? "";
  const labelId = labels.some((l) => l.id === rawLabel) ? rawLabel : "";

  // Don't search until the label list is known, or a label in the URL would be dropped for a moment
  const ready = !(rawLabel && labelsLoading);
  const hasFilters = !!(q || priority || labelId || due) || status !== "open";

  const view = useMemo(
    () => searchView({ q, priority, labelId, due, status }),
    [q, priority, labelId, due, status]
  );
  const { tasks, isLoading, error, refetch, toggleTask, deleteTask, actionError } = useTasks(view, {
    enabled: hasFilters && ready,
    keepPrevious: true,
  });

  // Reads window.location so a change can never use a stale copy of the other parameters
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  // The text box keeps its own state and updates the URL after a short pause
  const [text, setText] = useState(q);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function onTextChange(value: string) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setParam("q", value.trim()), 300);
  }

  function clearAll() {
    clearTimeout(timer.current);
    setText("");
    router.replace(pathname);
  }

  const nodes = nestTasks(tasks);

  return (
    <div>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          id="search-input"
          autoFocus
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          maxLength={100}
          placeholder="Search tasks by title or description"
          aria-label="Search tasks"
          className="w-full rounded-md border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex gap-1">
          {PRIORITIES.map((p) => {
            const active = priority === String(p);
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => setParam("priority", active ? "" : String(p))}
                className={clsx(
                  "rounded-md border px-2.5 py-1.5 text-sm font-medium",
                  active
                    ? priorityChip[p]
                    : "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                )}
              >
                P{p}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter by label"
          value={labelId}
          onChange={(e) => setParam("label", e.target.value)}
          className={selectClass}
        >
          <option value="">Any label</option>
          {labels.map((l) => (
            <option key={l.id} value={l.id}>
              @{l.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by due date"
          value={due}
          onChange={(e) => setParam("due", e.target.value)}
          className={selectClass}
        >
          {DUE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setParam("status", e.target.value === "open" ? "" : e.target.value)}
          className={selectClass}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="rounded-md px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-6">
        {actionError && <ActionError />}

        {!hasFilters ? (
          <p className="text-sm text-neutral-500">
            Type something or pick a filter to find tasks. Press / anywhere to jump here.
          </p>
        ) : error ? (
          <TasksError onRetry={() => refetch()} />
        ) : isLoading ? (
          <TasksLoading />
        ) : nodes.length === 0 ? (
          <p className="text-sm text-neutral-500">No tasks match.</p>
        ) : (
          <>
            <p className="mb-1 text-xs text-neutral-500">
              {nodes.length} {nodes.length === 1 ? "task" : "tasks"}
            </p>
            <ul>
              {nodes.map((n) => (
                <TaskItem
                  key={n.task.id}
                  task={n.task}
                  subtasks={n.subtasks}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}