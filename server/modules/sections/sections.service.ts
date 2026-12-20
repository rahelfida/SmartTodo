import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { SectionInput } from "./sections.schemas";

export const sectionSelect = {
  id: true,
  projectId: true,
  name: true,
  position: true,
} satisfies Prisma.SectionSelect;

// A section has no userId of its own, so ownership is checked through its project
async function getOwnedSection(userId: string, id: string) {
  const section = await prisma.section.findFirst({
    where: { id, project: { userId } },
  });
  if (!section) throw new AppError(404, "Section not found", "SECTION_NOT_FOUND");
  return section;
}

export async function createSection(userId: string, projectId: string, input: SectionInput) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    select: { id: true, isInbox: true },
  });
  if (!project) throw new AppError(404, "Project not found", "PROJECT_NOT_FOUND");
  if (project.isInbox) throw new AppError(400, "The Inbox cannot have sections", "INBOX_PROTECTED");

  const { _max } = await prisma.section.aggregate({
    where: { projectId },
    _max: { position: true },
  });

  return prisma.section.create({
    data: { projectId, name: input.name, position: (_max.position ?? 0) + 1 },
    select: sectionSelect,
  });
}

export async function renameSection(userId: string, id: string, input: SectionInput) {
  await getOwnedSection(userId, id);
  return prisma.section.update({ where: { id }, data: { name: input.name }, select: sectionSelect });
}

export async function deleteSection(userId: string, id: string) {
  await getOwnedSection(userId, id);
  // Tasks in this section are kept: the schema's onDelete: SetNull moves them to the project's top level
  await prisma.section.delete({ where: { id } });
}