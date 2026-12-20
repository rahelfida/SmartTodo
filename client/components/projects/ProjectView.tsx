"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Hash, Pencil, Plus, Trash2 } from "lucide-react";
import InlineNameForm from "@/components/ui/InlineNameForm";
import QuickAdd from "@/components/tasks/QuickAdd";
import TaskItem from "@/components/tasks/TaskItem";
import { ActionError, TasksError, TasksLoading } from "@/components/tasks/TaskStates";
import { useProject } from "@/hooks/useProject";
import { useTasks } from "@/hooks/useTasks";
import { ApiError, getErrorMessage } from "@/lib/api-error";
import { projectView } from "@/lib/task-views";
import { Priority, Section } from "@/types";
import { nestTasks, TaskNode } from "@/lib/task-filters";

type AddHandler = (title: string, priority: Priority, dueDate: string | null) => Promise<void>;

// A malformed or unknown id (400) and someone else's project (404) look the same to the user
const isMissing = (err: unknown) =>
  err instanceof ApiError && (err.status === 404 || err.status === 400);

export default function ProjectView({ id }: { id: string }) {
  const router = useRouter();
  const p = useProject(id);
  const t = useTasks(projectView(id));

  const [renaming, setRenaming] = useState(false);
  const [addingSection, setAddingSection] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (isMissing(p.error) || isMissing(t.error)) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold">Project not found</h1>
        <Link href="/inbox" className="text-sm text-red-600 hover:underline">
          Back to Inbox
        </Link>
      </div>
    );
  }
  if (p.error || t.error) {
    return (
      <TasksError
        onRetry={() => {
          p.refetch();
          t.refetch();
        }}
      />
    );
  }
  if (p.isLoading || t.isLoading || !p.project) return <TasksLoading />;

  const project = p.project;
  const sectionIds = new Set(project.sections.map((s) => s.id));

  const nodes = nestTasks(t.tasks);
  const openTasks = nodes.filter((n) => !n.task.completedAt);
  const doneTasks = nodes.filter((n) => n.task.completedAt);
  const tasksIn = (sectionId: string) => openTasks.filter((n) => n.task.sectionId === sectionId);
  // A task whose section isn't known (e.g. just deleted) falls back to the top level
  const unsectioned = openTasks.filter(
    (n) => !n.task.sectionId || !sectionIds.has(n.task.sectionId)
  );

  const adder =
    (sectionId: string | null): AddHandler =>
    async (title, priority, dueDate) => {
      await t.addTask({ title, priority, dueDate, projectId: id, sectionId });
    };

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

    const renderTasks = (list: TaskNode[]) => (
    <ul>
      {list.map((n) => (
        <TaskItem
          key={n.task.id}
          task={n.task}
          subtasks={n.subtasks}
          onToggle={t.toggleTask}
          onDelete={t.deleteTask}
        />
      ))}
    </ul>
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        {renaming ? (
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
        ) : (
          <h1 className="flex min-w-0 items-center gap-2 text-2xl font-bold">
            <Hash size={22} className="shrink-0" style={{ color: project.color }} />
            <span className="truncate">{project.name}</span>
          </h1>
        )}

        {!project.isInbox && !renaming && (
          <div className="flex shrink-0 gap-1 text-neutral-500">
            <button
              onClick={() => setRenaming(true)}
              aria-label="Rename project"
              className="rounded p-2 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={handleDeleteProject}
              aria-label="Delete project"
              className="rounded p-2 hover:bg-neutral-100 hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>

      {message && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
          {message}
        </p>
      )}
      {t.actionError && <ActionError />}

      {/* Tasks without a section */}
      {renderTasks(unsectioned)}
      <QuickAdd onAdd={adder(null)} />

      {/* One block per section */}
      {project.sections.map((section) => (
        <SectionBlock
          key={section.id}
          section={section}
          taskCount={tasksIn(section.id).length}
          onRename={(name) => p.renameSection(section.id, name)}
          onDelete={() => handleDeleteSection(section)}
        >
          {renderTasks(tasksIn(section.id))}
          <QuickAdd onAdd={adder(section.id)} />
        </SectionBlock>
      ))}

      {addingSection ? (
        <div className="mt-8">
          <InlineNameForm
            placeholder="Section name"
            submitLabel="Add section"
            onSubmit={async (name) => {
              await p.createSection(name);
              setAddingSection(false);
            }}
            onCancel={() => setAddingSection(false)}
          />
        </div>
      ) : (
        <button
          onClick={() => setAddingSection(true)}
          className="mt-8 flex items-center gap-2 text-sm text-neutral-500 hover:text-red-600"
        >
          <Plus size={16} /> Add section
        </button>
      )}

      {doneTasks.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">
            Completed ({doneTasks.length})
          </h2>
          {renderTasks(doneTasks)}
        </section>
      )}
    </div>
  );
}

interface SectionBlockProps {
  section: Section;
  taskCount: number;
  onRename: (name: string) => Promise<unknown>;
  onDelete: () => void;
  children: React.ReactNode;
}

function SectionBlock({ section, taskCount, onRename, onDelete, children }: SectionBlockProps) {
  const [editing, setEditing] = useState(false);

  return (
    <section className="mt-8">
      <div className="group flex items-center justify-between gap-3 border-b border-neutral-200 pb-2">
        {editing ? (
          <InlineNameForm
            initialValue={section.name}
            placeholder="Section name"
            submitLabel="Save"
            onSubmit={async (name) => {
              await onRename(name);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <h2 className="min-w-0 truncate text-sm font-semibold">
              {section.name}
              <span className="ml-2 font-normal text-neutral-400">{taskCount}</span>
            </h2>
            {/* Always visible on small screens (no hover on touch), hover-only on larger ones */}
            <div className="flex gap-1 text-neutral-500 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
              <button
                onClick={() => setEditing(true)}
                aria-label="Rename section"
                className="rounded p-1 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={onDelete}
                aria-label="Delete section"
                className="rounded p-1 hover:bg-neutral-100 hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </>
        )}
      </div>
      {children}
    </section>
  );
}