"use client"

import clsx from "clsx";
import { Calendar, Check, Trash2 } from "lucide-react";
import { Priority, Task } from "@/types";
import { formatDueDate } from "@/lib/date";

const priorityStyles: Record<Priority, string> = {
  1: "border-red-500 bg-red-50",
  2: "border-orange-500 bg-orange-50",
  3: "border-blue-500 bg-blue-50",
  4: "border-neutral-400",
};

interface TaskItemProps {
    task: Task;
    onToggle: (id: string) => void; // callback for completion
    onDelete: (id: string) => void; // callback for deletion
}

