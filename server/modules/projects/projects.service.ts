import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { sectionSelect } from "../sections/sections.service";
import { CreateProjectInput, UpdateProjectInput } from "./projects.schemas";

// _count with a filter gives us "open top-level tasks" for the sidebar badge in the same query
const projectSelect = {
  id: true,
  name: true,
  color: true,
  isInbox: true,
  isFavorite: true,
  position: true,
  _count: { select: { tasks: { where: { completedAt: null, parentId: null } } } },
} satisfies Prisma.ProjectSelect;

type ProjectRow = Prisma.ProjectGetPayload<{ select: typeof projectSelect }>;

function toDto(row: ProjectRow) {
  const { _count, ...project } = row;
  return { ...project, openTaskCount: _count.tasks };
}

async function getOwnedProject(userId: string, id: string) {
  const project = await prisma.project.findFirst({ where: { id, userId } });
  if (!project) throw new AppError(404, "Project not found", "PROJECT_NOT_FOUND");
  return project;
}

export async function listProjects(userId: string) {
  const rows = await prisma.project.findMany({
    where: { userId },
    select: projectSelect,
    orderBy: [{ isInbox: "desc" }, { position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toDto);
}

export async function getProject(userId: string, id: string) {
  const row = await prisma.project.findFirst({
    where: { id, userId },
    select: {
      ...projectSelect,
      sections: { select: sectionSelect, orderBy: [{ position: "asc" }, { id: "asc" }] },
    },
  });
  if (!row) throw new AppError(404, "Project not found", "PROJECT_NOT_FOUND");

  const { sections, ...project } = row;
  return { ...toDto(project), sections };
}

export async function createProject(userId: string, input: CreateProjectInput) {
  const { _max } = await prisma.project.aggregate({
    where: { userId },
    _max: { position: true },
  });

  const row = await prisma.project.create({
    data: {
      userId,
      name: input.name,
      color: input.color, // undefined falls back to the database default
      position: (_max.position ?? 0) + 1,
    },
    select: projectSelect,
  });
  return toDto(row);
}

export async function updateProject(userId: string, id: string, input: UpdateProjectInput) {
  const project = await getOwnedProject(userId, id);
  if (project.isInbox && input.name !== undefined) {
    throw new AppError(400, "The Inbox cannot be renamed", "INBOX_PROTECTED");
  }

  const row = await prisma.project.update({
    where: { id, userId },
    data: input,
    select: projectSelect,
  });
  return toDto(row);
}

export async function deleteProject(userId: string, id: string) {
  const project = await getOwnedProject(userId, id);
  if (project.isInbox) {
    throw new AppError(400, "The Inbox cannot be deleted", "INBOX_PROTECTED");
  }
  // Sections, tasks, subtasks and task-labels are removed by the schema's cascade rules
  await prisma.project.delete({ where: { id, userId } });
}