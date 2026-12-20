import { Label } from "@/types";

// A tinted pill in the label's own color. "1a" appended to a hex color is about 10% opacity.
export default function LabelChip({ label }: { label: Label }) {
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ color: label.color, backgroundColor: `${label.color}1a` }}
    >
      {label.name}
    </span>
  );
}