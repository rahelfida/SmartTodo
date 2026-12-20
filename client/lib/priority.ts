import { Priority } from "@/types";

export const PRIORITIES: Priority[] = [1, 2, 3, 4];

// The circle checkbox on a task row
export const priorityCircle: Record<Priority, string> = {
  1: "border-red-500 bg-red-50",
  2: "border-orange-500 bg-orange-50",
  3: "border-blue-500 bg-blue-50",
  4: "border-neutral-400",
};

// The selected state of a priority button in the dialog
export const priorityChip: Record<Priority, string> = {
  1: "border-red-500 bg-red-50 text-red-700",
  2: "border-orange-500 bg-orange-50 text-orange-700",
  3: "border-blue-500 bg-blue-50 text-blue-700",
  4: "border-neutral-400 bg-neutral-100 text-neutral-700",
};

export const priorityName: Record<Priority, string> = {
  1: "Urgent",
  2: "High",
  3: "Medium",
  4: "Low",
};

export const priorityPill: Record<Priority, string> = {
  1: "bg-red-50 text-red-600",
  2: "bg-orange-50 text-orange-600",
  3: "bg-blue-50 text-blue-600",
  4: "bg-neutral-100 text-neutral-500",
};