"use client";

import { useState } from "react";
import clsx from "clsx";
import { getErrorMessage } from "@/lib/api-error";
import { PROJECT_COLORS } from "@/lib/colors";

interface NameColorFormProps {
  placeholder: string;
  maxLength?: number;
  onCreate: (name: string, color: string) => Promise<void>;
  onCancel: () => void;
}

export default function NameColorForm({
  placeholder,
  maxLength = 100,
  onCreate,
  onCancel,
}: NameColorFormProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(PROJECT_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await onCreate(trimmed, color); // on success the parent closes this form
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="mx-1 mt-2 rounded-lg border border-neutral-300 bg-white p-3"
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full bg-white text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {PROJECT_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Use color ${c}`}
            onClick={() => setColor(c)}
            className={clsx(
              "h-5 w-5 rounded-full",
              color === c && "ring-2 ring-neutral-400 ring-offset-2"
            )}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded px-3 py-1 text-sm text-neutral-600 hover:bg-neutral-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!name.trim() || submitting}
          className="rounded bg-brand-600 px-3 py-1 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? "Adding..." : "Add"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}