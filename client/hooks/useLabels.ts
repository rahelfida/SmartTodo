"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import * as labelsApi from "@/lib/labels-api";

export function useLabels() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;
  const key = ["labels", userId] as const;
  const tasksKey = ["tasks", userId] as const;

  const query = useQuery({
    queryKey: key,
    queryFn: labelsApi.listLabels,
    enabled: !!userId,
  });

  const create = useMutation({
    mutationFn: labelsApi.createLabel,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: { name?: string; color?: string } }) =>
      labelsApi.updateLabel(id, patch),
    // Task rows show label names and colors, so those refresh too
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: key }),
        qc.invalidateQueries({ queryKey: tasksKey }),
      ]),
  });

  const remove = useMutation({
    mutationFn: labelsApi.deleteLabel,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: tasksKey });
    },
  });

  return {
    labels: query.data ?? [],
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
    createLabel: create.mutateAsync,
    updateLabel: (id: string, patch: { name?: string; color?: string }) =>
      update.mutateAsync({ id, patch }),
    deleteLabel: remove.mutateAsync,
  };
}