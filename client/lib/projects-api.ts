import { Project, ProjectDetail, Section } from "@/types";
import { api } from "./api";

export async function listProjects(): Promise<Project[]> {
  const data = await api<{ projects: Project[] }>("/projects");
  return data.projects;
}

export async function getProject(id: string): Promise<ProjectDetail> {
  const data = await api<{ project: ProjectDetail }>(`/projects/${id}`);
  return data.project;
}

export async function createProject(input: { name: string; color?: string }): Promise<Project> {
  const data = await api<{ project: Project }>("/projects", { method: "POST", body: input });
  return data.project;
}

export async function updateProject(
  id: string,
  patch: { name?: string; color?: string; isFavorite?: boolean }
): Promise<Project> {
  const data = await api<{ project: Project }>(`/projects/${id}`, { method: "PATCH", body: patch });
  return data.project;
}

export async function deleteProject(id: string): Promise<void> {
  await api<void>(`/projects/${id}`, { method: "DELETE" });
}

export async function createSection(projectId: string, name: string): Promise<Section> {
  const data = await api<{ section: Section }>(`/projects/${projectId}/sections`, {
    method: "POST",
    body: { name },
  });
  return data.section;
}

export async function renameSection(id: string, name: string): Promise<Section> {
  const data = await api<{ section: Section }>(`/sections/${id}`, { method: "PATCH", body: { name } });
  return data.section;
}

export async function deleteSection(id: string): Promise<void> {
  await api<void>(`/sections/${id}`, { method: "DELETE" });
}