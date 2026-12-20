"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import * as projectsApi from "@/lib/projects-api";

export function useProjects() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const userId = user?.id;
  const key = ["projects", userId] as const;

  const query = useQuery({
    queryKey: key,
    queryFn: projectsApi.listProjects,
    enabled: !!userId,
  });

  const create = useMutation({
    mutationFn: projectsApi.createProject,
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  return {
    projects: query.data ?? [],
    isLoading: query.isPending,
    createProject: create.mutateAsync,
  };
}