"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import QuickAdd from "@/components/tasks/QuickAdd";
import TaskItem from "@/components/tasks/TaskItem";
import InlineNameForm from "@/components/ui/InlineNameForm";
import { groupBySection, TaskNode } from "@/lib/task-filters";
import { Priority, Section } from "@/types";
import { ProjectContentProps } from "./types";

type AddHandler = (title: string, priority: Priority, dueDate: string | null) => Promise<void>;

export default function ProjectList({
  sections,
  nodes,
  onToggle,
  onDelete,
  onAddTask,
  onCreateSection,
  onRenameSection,
  onDeleteSection,
}: ProjectContentProps) {
  const [addingSection, setAddingSection] = useState(false);
  const groups = groupBySection(sections, nodes);

  const adder =
    (sectionId: string | null): AddHandler =>
    (title, priority, dueDate) =>
      onAddTask(sectionId, title, priority, dueDate);

  const renderTasks = (list: TaskNode[]) => (
    <ul>
      {list.map((n) => (
        <TaskItem
          key={n.task.id}
          task={n.task}
          subtasks={n.subtasks}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );

  return (
    <div>
      {renderTasks(groups.unsectioned)}
      <QuickAdd onAdd={adder(null)} />

      {sections.map((section) => {
        const list = groups.inSection(section.id);
        return (
          <SectionBlock
            key={section.id}
            section={section}
            taskCount={list.length}
            onRename={(name) => onRenameSection(section.id, name)}
            onDelete={() => onDeleteSection(section)}
          >
            {renderTasks(list)}
            <QuickAdd onAdd={adder(section.id)} />
          </SectionBlock>
        );
      })}

      {addingSection ? (
        <div className="mt-8">
          <InlineNameForm
            placeholder="Section name"
            submitLabel="Add section"
            onSubmit={async (name) => {
              await onCreateSection(name);
              setAddingSection(false);
            }}
            onCancel={() => setAddingSection(false)}
          />
        </div>
      ) : (
        <button
          onClick={() => setAddingSection(true)}
          className="mt-8 flex items-center gap-2 text-sm text-neutral-500 hover:text-brand-600"
        >
          <Plus size={16} /> Add section
        </button>
      )}

      {groups.done.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">
            Completed ({groups.done.length})
          </h2>
          {renderTasks(groups.done)}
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
      <div className="group mb-3 flex items-center justify-between gap-3 border-b border-neutral-200 pb-2">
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
            <div className="flex gap-1 text-neutral-500 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
              <button
                onClick={() => setEditing(true)}
                aria-label="Rename section"
                className="rounded p-1 hover:bg-white hover:text-neutral-900"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={onDelete}
                aria-label="Delete section"
                className="rounded p-1 hover:bg-white hover:text-red-600"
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