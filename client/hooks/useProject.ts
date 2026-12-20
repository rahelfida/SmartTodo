"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import * as projectsApi from "@/lib/projects-api";

export function useProject(id: string) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;

  const key = ["project", userId, id] as const;
  const listKey = ["projects", userId] as const;
  const tasksKey = ["tasks", userId] as const;

  const query = useQuery({
    queryKey: key,
    queryFn: () => projectsApi.getProject(id),
    enabled: !!userId,
  });

  const rename = useMutation({
    mutationFn: (name: string) => projectsApi.updateProject(id, { name }),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: key }),
        qc.invalidateQueries({ queryKey: listKey }),
      ]),
  });

  const remove = useMutation({
    mutationFn: () => projectsApi.deleteProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: listKey });
      // Mark task lists stale WITHOUT refetching: the page showing this project's
      // tasks is still mounted for a moment, and refetching would hit a 404.
      qc.invalidateQueries({ queryKey: tasksKey, refetchType: "none" });
    },
  });

  const addSection = useMutation({
    mutationFn: (name: string) => projectsApi.createSection(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const renameSection = useMutation({
    mutationFn: ({ sectionId, name }: { sectionId: string; name: string }) =>
      projectsApi.renameSection(sectionId, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const removeSection = useMutation({
    mutationFn: (sectionId: string) => projectsApi.deleteSection(sectionId),
    // Its tasks moved to the top level, so tasks must refresh too
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: key }),
        qc.invalidateQueries({ queryKey: tasksKey }),
      ]),
  });

  return {
    project: query.data,
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
    renameProject: (name: string) => rename.mutateAsync(name),
    deleteProject: () => remove.mutateAsync(),
    createSection: (name: string) => addSection.mutateAsync(name),
    renameSection: (sectionId: string, name: string) =>
      renameSection.mutateAsync({ sectionId, name }),
    deleteSection: (sectionId: string) => removeSection.mutateAsync(sectionId),
  };
}