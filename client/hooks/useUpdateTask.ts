"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import * as tasksApi from "@/lib/tasks-api";

export function useUpdateTask() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;

  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: tasksApi.UpdateTaskInput }) =>
      tasksApi.updateTask(id, patch),
    // Moving a task changes lists and sidebar counts, so refresh both.
    // Returning the promise means mutateAsync resolves only once fresh data is in.
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["tasks", userId] }),
        qc.invalidateQueries({ queryKey: ["projects", userId] }),
        qc.invalidateQueries({ queryKey: ["labels", userId] })
      ]),
  });
}