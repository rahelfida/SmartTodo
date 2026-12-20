"use client";

import { Priority } from "@/types";
import { useTasks } from "@/hooks/useTasks";
import { nestTasks } from "@/lib/task-filters";
import { TaskView, ViewName, views } from "@/lib/task-views";
import QuickAdd from "./QuickAdd";
import { ActionError, TasksError, TasksLoading } from "./TaskStates";
import TaskItem from "./TaskItem";

export default function TaskList({ view: viewProp }: { view: ViewName | TaskView }) {
  const view = typeof viewProp === "string" ? views[viewProp] : viewProp;
  const { tasks, isLoading, error, refetch, addTask, toggleTask, deleteTask, actionError } =
    useTasks(view);

  async function handleAdd(title: string, priority: Priority, dueDate: string | null) {
    const defaults = view.newTask();
    await addTask({
      title,
      priority,
      dueDate: dueDate ?? defaults.dueDate,
      projectId: defaults.projectId,
      labelIds: defaults.labelIds,
    });
  }

  if (isLoading) return <TasksLoading />;
  if (error) return <TasksError onRetry={() => refetch()} />;

  const nodes = nestTasks(view.sort ? [...tasks].sort(view.sort) : tasks);
  const openNodes = nodes.filter((n) => !n.task.completedAt);
  const doneNodes = view.showCompleted ? nodes.filter((n) => n.task.completedAt) : [];

  return (
    <div>
      {actionError && <ActionError />}

      {openNodes.length === 0 && (
        <p className="py-6 text-sm text-neutral-500">Nothing to do. Enjoy your day!</p>
      )}
      <ul>
        {openNodes.map((n) => (
          <TaskItem
            key={n.task.id}
            task={n.task}
            subtasks={n.subtasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
          />
        ))}
      </ul>

      <QuickAdd onAdd={handleAdd} />

      {doneNodes.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">
            Completed ({doneNodes.length})
          </h2>
          <ul>
            {doneNodes.map((n) => (
              <TaskItem
                key={n.task.id}
                task={n.task}
                subtasks={n.subtasks}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}