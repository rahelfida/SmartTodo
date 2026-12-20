"use client";

import { useTasks } from "@/hooks/useTasks";
import { groupByDay, isOpen, nestTasks } from "@/lib/task-filters";
import { views } from "@/lib/task-views";
import { ActionError, TasksError, TasksLoading } from "./TaskStates";
import TaskItem from "./TaskItem";

export default function UpcomingView() {
  const { tasks, isLoading, error, refetch, toggleTask, deleteTask, actionError } = useTasks(
    views.upcoming
  );

  if (isLoading) return <TasksLoading />;
  if (error) return <TasksError onRetry={() => refetch()} />;

  const nodes = nestTasks(tasks);
  const subtasksOf = new Map(nodes.map((n) => [n.task.id, n.subtasks] as const));
  const groups = groupByDay(nodes.map((n) => n.task).filter(isOpen));

  if (groups.length === 0) {
    return <p className="py-6 text-sm text-neutral-500">Nothing coming up.</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      {actionError && <ActionError />}
      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="border-b border-neutral-200 pb-2 text-sm font-semibold">{group.label}</h2>
          <ul>
            {group.tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                subtasks={subtasksOf.get(task.id)}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}