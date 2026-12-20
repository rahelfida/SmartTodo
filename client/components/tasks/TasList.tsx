"use client";

import { Priority } from "@/types";
import { useTasks } from "@/hooks/useTasks";
import { TaskView, ViewName, views } from "@/lib/task-views";
import QuickAdd from "./QuickAdd";
import { ActionError, TasksError, TasksLoading } from "./TaskStates";
import TaskItem from "./TaskItem";

export default function TaskList({ view: viewProp }: { view: ViewName | TaskView }){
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

  const sorted = view.sort ? [...tasks].sort(view.sort) : tasks;
  const openTasks = sorted.filter((t) => !t.completedAt);
  const doneTasks = view.showCompleted ? sorted.filter((t) => t.completedAt) : [];

  return (
    <div>
      {actionError && <ActionError />}

      {openTasks.length === 0 && (
        <p className="py-6 text-sm text-neutral-500">Nothing to do. Enjoy your day!</p>
      )}
      <ul>
        {openTasks.map((task) => (
          <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
        ))}
      </ul>

      <QuickAdd onAdd={handleAdd} />

      {doneTasks.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">
            Completed ({doneTasks.length})
          </h2>
          <ul>
            {doneTasks.map((task) => (
              <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}