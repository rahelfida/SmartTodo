"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { useProjects } from "@/hooks/useProjects";
import { useUpdateTask } from "@/hooks/useUpdateTask";
import { getErrorMessage } from "@/lib/api-error";
import { useAuth } from "@/lib/auth-context";
import { dateInputToIso, toDateKey } from "@/lib/date";
import { PRIORITIES, priorityChip } from "@/lib/priority";
import * as projectsApi from "@/lib/projects-api";
import { UpdateTaskInput } from "@/lib/tasks-api";
import { Priority, Task } from "@/types";
import { useLabels } from "@/hooks/useLabels";
import SubtaskSection from "./SubtaskSection";


const fieldClass =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 disabled:bg-neutral-100 disabled:text-neutral-500";
const labelClass = "mb-1 block text-xs font-medium text-neutral-600";

export default function TaskDialog({ task, onClose }: { task: Task; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { user } = useAuth();
  const { projects } = useProjects();
  const update = useUpdateTask();

  const originalDate = task.dueDate ? toDateKey(task.dueDate) : "";
  const isSubtask = task.parentId !== null;

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [date, setDate] = useState(originalDate);
  const [projectId, setProjectId] = useState(task.projectId);
  const [sectionId, setSectionId] = useState<string | null>(task.sectionId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
    const { labels } = useLabels();
  const [labelIds, setLabelIds] = useState<string[]>(task.labels.map((l) => l.id));

  function toggleLabel(id: string) {
    setLabelIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  // Sections of whichever project is currently selected (shares the cache with project pages)
  const sectionsQuery = useQuery({
    queryKey: ["project", user?.id, projectId],
    queryFn: () => projectsApi.getProject(projectId),
    enabled: !!user?.id,
  });
  const sections = sectionsQuery.data?.sections ?? [];

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();
  }, []);

  const close = () => dialogRef.current?.close(); // triggers onClose, which unmounts us

  function changeProject(id: string) {
    setProjectId(id);
    setSectionId(null); // a section belongs to one project, so reset it
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || saving) return;

    // Build a patch of ONLY what changed
    const patch: UpdateTaskInput = {};
    if (trimmed !== task.title) patch.title = trimmed;
    if (description !== task.description) patch.description = description;
    if (priority !== task.priority) patch.priority = priority;
    if (date !== originalDate) patch.dueDate = date ? dateInputToIso(date) : null;
    if (projectId !== task.projectId) patch.projectId = projectId;
    if (sectionId !== task.sectionId) patch.sectionId = sectionId;
    const originalLabelIds = task.labels.map((l) => l.id);
    const labelsChanged = labelIds.length !== originalLabelIds.length || labelIds.some((l) => !originalLabelIds.includes(l));
    if (labelsChanged) patch.labelIds = labelIds;
    if (Object.keys(patch).length === 0) {
      close(); // nothing changed, so no request
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await update.mutateAsync({ id: task.id, patch });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        // Clicks on the dimmed backdrop land on the <dialog> element itself
        if (e.target === dialogRef.current) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl bg-white p-0 text-neutral-900 shadow-xl backdrop:bg-black/40"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={500}
          aria-label="Task name"
          placeholder="Task name"
          className="w-full bg-white text-lg font-semibold text-neutral-900 outline-none placeholder:text-neutral-400"
        />

        <div>
          <label className={labelClass} htmlFor="task-description">
            Description
          </label>
          <textarea
            id="task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={5000}
            rows={4}
            className={fieldClass}
          />
        </div>

        <div>
          <span className={labelClass}>Priority</span>
          <div className="flex gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={priority === p}
                onClick={() => setPriority(p)}
                className={clsx(
                  "rounded-md border px-3 py-1.5 text-sm font-medium",
                  priority === p
                    ? priorityChip[p]
                    : "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                )}
              >
                P{p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="task-date">
            Due date
          </label>
          <div className="flex gap-2">
            <input
              id="task-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={fieldClass}
            />
            {date && (
              <button
                type="button"
                onClick={() => setDate("")}
                className="shrink-0 rounded-md px-3 text-sm text-neutral-600 hover:bg-neutral-100"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="task-project">
              Project
            </label>
            <select
              id="task-project"
              value={projectId}
              onChange={(e) => changeProject(e.target.value)}
              disabled={isSubtask}
              className={fieldClass}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {!isSubtask && sections.length > 0 && (
            <div>
              <label className={labelClass} htmlFor="task-section">
                Section
              </label>
              <select
                id="task-section"
                value={sectionId ?? ""}
                onChange={(e) => setSectionId(e.target.value || null)}
                className={fieldClass}
              >
                <option value="">No section</option>
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

                <div>
          <span className={labelClass}>Labels</span>
          {labels.length === 0 ? (
            <p className="text-xs text-neutral-500">
              No labels yet. Create one from the sidebar.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {labels.map((label) => {
                const selected = labelIds.includes(label.id);
                return (
                  <button
                    key={label.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleLabel(label.id)}
                    className={clsx(
                      "rounded-full border px-3 py-1 text-xs font-medium",
                      !selected && "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                    )}
                    style={
                      selected
                        ? { borderColor: label.color, color: label.color, backgroundColor: `${label.color}1a` }
                        : undefined
                    }
                  >
                    @{label.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!isSubtask && <SubtaskSection parentId={task.id} />}

        {isSubtask && (
          <p className="text-xs text-neutral-500">
            A subtask stays in its parent&apos;s project. Move the parent task instead.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={close}
            className="rounded-md px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim() || saving}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}