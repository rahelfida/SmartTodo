"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Pencil, Tag, Trash2 } from "lucide-react";
import InlineNameForm from "@/components/ui/InlineNameForm";
import TaskList from "../tasks/TasList";
import { TasksError, TasksLoading } from "@/components/tasks/TaskStates";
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

  if (isLoading) return <TasksLoading />;
  if (error) return <TasksError onRetry={() => refetch()} />;

  // Someone else's label, a deleted one or a made-up id all look the same: not found
  const label = labels.find((l) => l.id === id);
  if (!label) {
    return (
      <div>
        <h1 className="mb-2 text-2xl font-bold">Label not found</h1>
        <Link href="/inbox" className="text-sm text-red-600 hover:underline">
          Back to Inbox
        </Link>
      </div>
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
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        {renaming ? (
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
        ) : (
          <h1 className="flex min-w-0 items-center gap-2 text-2xl font-bold">
            <Tag size={22} className="shrink-0" style={{ color: label.color }} />
            <span className="truncate">{label.name}</span>
          </h1>
        )}

        {!renaming && (
          <div className="flex shrink-0 gap-1 text-neutral-500">
            <button
              onClick={() => setRenaming(true)}
              aria-label="Rename label"
              className="rounded p-2 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={handleDelete}
              aria-label="Delete label"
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

      <TaskList view={view} />
    </div>
  );
}