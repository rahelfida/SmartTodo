"use client";

import { keepPreviousData, QueryKey, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import * as tasksApi from "@/lib/tasks-api";
import { TaskView } from "@/lib/task-views";
import { Task } from "@/types";

type Snapshot = [QueryKey, Task[] | undefined][];

export function useTasks(
  view: TaskView,
  options: { enabled?: boolean; keepPrevious?: boolean } = {}
) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;
  const projectsKey = ["projects", userId] as const; // sidebar counts depend on tasks

  const allKey = ["tasks", userId] as const;            // every task list of this user
  const listKey = [...allKey, view.key] as const;       // just this view
  const labelsKey = ["labels", userId] as const;

    const query = useQuery({
    queryKey: listKey,
    queryFn: () => tasksApi.listTasks(view.getQuery()),
    enabled: !!userId && (options.enabled ?? true),
    placeholderData: options.keepPrevious ? keepPreviousData : undefined,
  });

  // Apply one change to every cached list (Inbox, Today, Upcoming) at once
  function patchCaches(fn: (tasks: Task[]) => Task[]) {
    qc.setQueriesData<Task[]>({ queryKey: allKey }, (old) => (old ? fn(old) : old));
  }

  async function takeSnapshot(): Promise<Snapshot> {
    await qc.cancelQueries({ queryKey: allKey }); // stop in-flight fetches overwriting our change
    return qc.getQueriesData<Task[]>({ queryKey: allKey });
  }

  function restore(snapshot: Snapshot) {
    for (const [key, data] of snapshot) qc.setQueryData(key, data);
  }

  const create = useMutation({
    mutationFn: tasksApi.createTask,
    // create:
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: allKey });
      qc.invalidateQueries({ queryKey: projectsKey });
      qc.invalidateQueries({ queryKey: labelsKey });
    },

  });

  const toggle = useMutation({
    mutationFn: (task: Task) =>
      task.completedAt ? tasksApi.reopenTask(task.id) : tasksApi.completeTask(task.id),
    onMutate: async (task) => {
      const snapshot = await takeSnapshot();
      const now = new Date().toISOString();
      patchCaches((list) =>
        list.map((t) => {
          if (t.id === task.id) return { ...t, completedAt: task.completedAt ? null : now };
          // Completing a parent completes its open subtasks too (reopening does not undo them)
          if (!task.completedAt && t.parentId === task.id && !t.completedAt) {
            return { ...t, completedAt: now };
          }
          return t;
        })
      );
      return { snapshot };
    },
    onError: (_err, _task, ctx) => {
      if (ctx) restore(ctx.snapshot); // the server said no, so put everything back
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: allKey });
      qc.invalidateQueries({ queryKey: projectsKey });
      qc.invalidateQueries({ queryKey: labelsKey });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onMutate: async (id) => {
      const snapshot = await takeSnapshot();
      patchCaches((list) => list.filter((t) => t.id !== id && t.parentId !== id));
      return { snapshot };
    },
    onError: (_err, _id, ctx) => {
      if (ctx) restore(ctx.snapshot);
    },
    onSettled: () => {
  qc.invalidateQueries({ queryKey: allKey });
  qc.invalidateQueries({ queryKey: projectsKey });
  qc.invalidateQueries({ queryKey: labelsKey });
},
  });

  const tasks = query.data ?? [];

  return {
    tasks,
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
    addTask: (input: tasksApi.CreateTaskInput) => create.mutateAsync(input),
    toggleTask: (id: string) => {
      const task = tasks.find((t) => t.id === id);
      if (task) toggle.mutate(task);
    },
    deleteTask: (id: string) => remove.mutate(id),
    actionError: toggle.error ?? remove.error,
  };
}