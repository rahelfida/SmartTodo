import { ListChecks } from "lucide-react";

interface SubtaskProgressProps {
  done: number;
  total: number;
  variant?: "inline" | "bar";
}

export default function SubtaskProgress({ done, total, variant = "inline" }: SubtaskProgressProps) {
  if (total === 0) return null;

  if (variant === "inline") {
    return (
      <span className="flex items-center gap-1 text-neutral-500">
        <ListChecks size={12} />
        {done}/{total}
      </span>
    );
  }

  const pct = Math.round((done / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>Progress</span>
        <span>
          {done}/{total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100"
      >
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}