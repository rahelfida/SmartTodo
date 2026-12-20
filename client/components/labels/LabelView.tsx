"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Pencil, Tag, Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/Page";
import TaskList from "../tasks/TasList";
import { TasksError, TasksLoading } from "@/components/tasks/TaskStates";
import InlineNameForm from "@/components/ui/InlineNameForm";
import { useLabels } from "@/hooks/useLabels";
import { getErrorMessage } from "@/lib/api-error";
import { normalizeLabelName } from "@/lib/labels";
import { labelView } from "@/lib/task-views";

export default function LabelView({ id }: { id: string }) {
  const router = useRouter();
  const { labels, isLoading, error, refetch, updateLabel, deleteLabel } = useLabels();
  const view = useMemo(() => labelView(id), [id]);
  const [renaming, setRenaming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (isLoading) return <PageShell><TasksLoading /></PageShell>;
  if (error) return <PageShell><TasksError onRetry={() => refetch()} /></PageShell>;

  const label = labels.find((l) => l.id === id);
  if (!label) {
    return (
      <PageShell>
        <h1 className="mb-2 text-2xl font-bold">Label not found</h1>
        <Link href="/inbox" className="text-sm text-brand-600 hover:underline">
          Back to Inbox
        </Link>
      </PageShell>
    );
  }

  async function handleDelete() {
    if (!label) return;
    if (!window.confirm(`Delete the label "${label.name}"? Tasks keep existing, they just lose the label.`)) {
      return;
    }
    setMessage(null);
    try {
      await deleteLabel(id);
      router.replace("/inbox");
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
  }

  return (
    <PageShell>
      <header className="mb-8 flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-neutral-500">Label</p>
          {renaming ? (
            <div className="mt-2 max-w-md">
              <InlineNameForm
                initialValue={label.name}
                placeholder="Label name"
                submitLabel="Save"
                onSubmit={async (name) => {
                  await updateLabel(id, { name: normalizeLabelName(name) });
                  setRenaming(false);
                }}
                onCancel={() => setRenaming(false)}
              />
            </div>
          ) : (
            <h1 className="mt-1 flex items-center gap-2 text-3xl font-bold tracking-tight text-neutral-900">
              <Tag size={26} className="shrink-0" style={{ color: label.color }} />
              <span className="truncate">{label.name}</span>
            </h1>
          )}
        </div>

        {!renaming && (
          <div className="flex shrink-0 gap-1 text-neutral-500">
            <button
              onClick={() => setRenaming(true)}
              aria-label="Rename label"
              className="rounded p-2 hover:bg-white hover:text-neutral-900"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={handleDelete}
              aria-label="Delete label"
              className="rounded p-2 hover:bg-white hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </header>

      {message && (
        <p role="alert" className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
          {message}
        </p>
      )}

      <TaskList view={view} />
    </PageShell>
  );
}