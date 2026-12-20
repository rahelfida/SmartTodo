"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { Columns3, Hash, List, Pencil, Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/Page";
import { ActionError, TasksError, TasksLoading } from "@/components/tasks/TaskStates";
import InlineNameForm from "@/components/ui/InlineNameForm";
import { useProject } from "@/hooks/useProject";
import { useTasks } from "@/hooks/useTasks";
import { useViewMode } from "@/hooks/useViewMode";
import { ApiError, getErrorMessage } from "@/lib/api-error";
import { nestTasks } from "@/lib/task-filters";
import { projectView } from "@/lib/task-views";
import { Priority, Section } from "@/types";
import ProjectBoard from "./ProjectBoard";
import ProjectList from "./ProjectList";

// A malformed or unknown id (400) and someone else's project (404) look the same to the user
const isMissing = (err: unknown) =>
  err instanceof ApiError && (err.status === 404 || err.status === 400);

export default function ProjectView({ id }: { id: string }) {
  const router = useRouter();
  const p = useProject(id);
  const t = useTasks(projectView(id));
  const [mode, setMode] = useViewMode();
  const [renaming, setRenaming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (isMissing(p.error) || isMissing(t.error)) {
    return (
      <PageShell>
        <h1 className="mb-2 text-2xl font-bold">Project not found</h1>
        <Link href="/inbox" className="text-sm text-brand-600 hover:underline">
          Back to Inbox
        </Link>
      </PageShell>
    );
  }
  if (p.error || t.error) {
    return (
      <PageShell>
        <TasksError
          onRetry={() => {
            p.refetch();
            t.refetch();
          }}
        />
      </PageShell>
    );
  }
  if (p.isLoading || t.isLoading || !p.project) {
    return (
      <PageShell>
        <TasksLoading />
      </PageShell>
    );
  }

  const project = p.project;

  async function handleAddTask(
    sectionId: string | null,
    title: string,
    priority: Priority,
    dueDate: string | null
  ) {
    await t.addTask({ title, priority, dueDate, projectId: id, sectionId });
  }

  async function handleDeleteProject() {
    if (!window.confirm(`Delete "${project.name}" and all of its tasks? This cannot be undone.`)) {
      return;
    }
    setMessage(null);
    try {
      await p.deleteProject();
      router.replace("/inbox");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  async function handleDeleteSection(section: Section) {
    if (!window.confirm(`Delete the section "${section.name}"? Its tasks move to the top of the project.`)) {
      return;
    }
    setMessage(null);
    try {
      await p.deleteSection(section.id);
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  const content = {
    sections: project.sections,
    nodes: nestTasks(t.tasks),
    onToggle: t.toggleTask,
    onDelete: t.deleteTask,
    onAddTask: handleAddTask,
    onCreateSection: p.createSection,
    onRenameSection: p.renameSection,
    onDeleteSection: handleDeleteSection,
  };

  return (
    <PageShell wide={mode === "board"}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-neutral-500">Project</p>
          {renaming ? (
            <div className="mt-2 max-w-md">
              <InlineNameForm
                initialValue={project.name}
                placeholder="Project name"
                submitLabel="Save"
                onSubmit={async (name) => {
                  await p.renameProject(name);
                  setRenaming(false);
                }}
                onCancel={() => setRenaming(false)}
              />
            </div>
          ) : (
            <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold tracking-tight text-neutral-900">
              <Hash size={26} className="shrink-0" style={{ color: project.color }} />
              <span className="truncate">{project.name}</span>
            </h1>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="View"
            className="flex rounded-lg border border-neutral-200 bg-white p-0.5 text-sm"
          >
            {(["list", "board"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={clsx(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium capitalize",
                  mode === m
                    ? "bg-brand-50 text-brand-700"
                    : "text-neutral-500 hover:text-neutral-900"
                )}
              >
                {m === "list" ? <List size={14} /> : <Columns3 size={14} />}
                {m}
              </button>
            ))}
          </div>

          {!project.isInbox && !renaming && (
            <div className="flex gap-1 text-neutral-500">
              <button
                onClick={() => setRenaming(true)}
                aria-label="Rename project"
                className="rounded p-2 hover:bg-white hover:text-neutral-900"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={handleDeleteProject}
                aria-label="Delete project"
                className="rounded p-2 hover:bg-white hover:text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
      </header>

      {message && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
          {message}
        </p>
      )}
      {t.actionError && <ActionError />}

      {mode === "board" ? <ProjectBoard {...content} /> : <ProjectList {...content} />}
    </PageShell>
  );
}