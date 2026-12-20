"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/api-error";

interface InlineNameFormProps {
  initialValue?: string;
  placeholder: string;
  submitLabel: string;
  onSubmit: (name: string) => Promise<unknown>;   // was Promise<void>
  onCancel: () => void;
}

export default function InlineNameForm({
  initialValue = "",
  placeholder,
  submitLabel,
  onSubmit,
  onCancel,
}: InlineNameFormProps) {
  const [value, setValue] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = value.trim();
    if (!name || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(name);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="flex-1"
    >
      <div className="flex items-center gap-2">
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          maxLength={100}
          className="min-w-0 flex-1 rounded border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-brand-500"
        />
        <button
          type="submit"
          disabled={!value.trim() || submitting}
          className="rounded bg-brand-600 px-3 py-1 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-100"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}