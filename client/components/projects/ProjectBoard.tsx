"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import BoardCard from "@/components/tasks/BoardCard";
import QuickAdd from "@/components/tasks/QuickAdd";
import InlineNameForm from "@/components/ui/InlineNameForm";
import { groupBySection, TaskNode } from "@/lib/task-filters";
import { Priority, Section } from "@/types";
import BoardColumn from "./BoardColumn";
import { ProjectContentProps } from "./types";

// The colored line above each column, cycling like in your reference design
const ACCENTS = [
  "bg-neutral-800",
  "bg-blue-500",
  "bg-orange-300",
  "bg-purple-500",
  "bg-pink-400",
  "bg-teal-500",
];

type AddHandler = (title: string, priority: Priority, dueDate: string | null) => Promise<void>;

export default function ProjectBoard({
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

  const cards = (list: TaskNode[]) =>
    list.length > 0 && (
      <ul className="flex flex-col gap-2.5">
        {list.map((n) => (
          <BoardCard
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
    <div className="flex items-start gap-5 overflow-x-auto pb-6">
      <BoardColumn
        title={sections.length === 0 ? "Tasks" : "No section"}
        count={groups.unsectioned.length}
        accent={ACCENTS[0]}
      >
        <div className="flex flex-col gap-2.5">
          {cards(groups.unsectioned)}
          <QuickAdd variant="board" onAdd={adder(null)} />
        </div>
      </BoardColumn>

      {sections.map((section, i) => {
        const list = groups.inSection(section.id);
        return (
          <SectionColumn
            key={section.id}
            section={section}
            count={list.length}
            accent={ACCENTS[(i + 1) % ACCENTS.length]}
            onRename={(name) => onRenameSection(section.id, name)}
            onDelete={() => onDeleteSection(section)}
          >
            <div className="flex flex-col gap-2.5">
              {cards(list)}
              <QuickAdd variant="board" onAdd={adder(section.id)} />
            </div>
          </SectionColumn>
        );
      })}

      {groups.done.length > 0 && (
        <BoardColumn title="Completed" count={groups.done.length} accent="bg-green-500">
          {cards(groups.done)}
        </BoardColumn>
      )}

      <div className="w-72 shrink-0 sm:w-80">
        {addingSection ? (
          <div className="rounded-xl border border-neutral-300 bg-white p-3">
            <InlineNameForm
              placeholder="Section name"
              submitLabel="Add"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 py-3 text-sm text-neutral-500 hover:border-brand-500 hover:text-brand-600"
          >
            <Plus size={16} /> Add section
          </button>
        )}
      </div>
    </div>
  );
}

interface SectionColumnProps {
  section: Section;
  count: number;
  accent: string;
  onRename: (name: string) => Promise<unknown>;
  onDelete: () => void;
  children: React.ReactNode;
}

function SectionColumn({ section, count, accent, onRename, onDelete, children }: SectionColumnProps) {
  const [editing, setEditing] = useState(false);

  return (
    <BoardColumn
      title={section.name}
      count={count}
      accent={accent}
      editing={
        editing ? (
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
        ) : undefined
      }
      actions={
        <div className="flex shrink-0 gap-1 text-neutral-500 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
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
      }
    >
      {children}
    </BoardColumn>
  );
}