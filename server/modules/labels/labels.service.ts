import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { isUniqueViolation } from "../../utils/prismaErrors";
import { CreateLabelInput, UpdateLabelInput } from "./labels.schemas";

const labelSelect = {
  id: true,
  name: true,
  color: true,
  // Open top-level tasks that carry this label, for the sidebar badge
  _count: { select: { tasks: { where: { task: { completedAt: null, parentId: null } } } } },
} satisfies Prisma.LabelSelect;

type LabelRow = Prisma.LabelGetPayload<{ select: typeof labelSelect }>;

function toDto(row: LabelRow) {
  const { _count, ...label } = row;
  return { ...label, openTaskCount: _count.tasks };
}

const labelExists = () =>
  new AppError(409, "You already have a label with this name", "LABEL_EXISTS");

async function assertNameFree(userId: string, name: string, exceptId?: string) {
  const existing = await prisma.label.findFirst({
    where: {
      userId,
      name: { equals: name, mode: "insensitive" },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
    select: { id: true },
  });
  if (existing) throw labelExists();
}

async function assertOwned(userId: string, id: string) {
  const label = await prisma.label.findFirst({ where: { id, userId }, select: { id: true } });
  if (!label) throw new AppError(404, "Label not found", "LABEL_NOT_FOUND");
}

export async function listLabels(userId: string) {
  const rows = await prisma.label.findMany({
    where: { userId },
    select: labelSelect,
    orderBy: { name: "asc" },
  });
  return rows.map(toDto);
}

export async function createLabel(userId: string, input: CreateLabelInput) {
  await assertNameFree(userId, input.name);
  const row = await prisma.label
    .create({
      data: { userId, name: input.name, color: input.color },
      select: labelSelect,
    })
    .catch((err) => {
      if (isUniqueViolation(err)) throw labelExists(); // two simultaneous requests
      throw err;
    });
  return toDto(row);
}

export async function updateLabel(userId: string, id: string, input: UpdateLabelInput) {
  await assertOwned(userId, id);
  if (input.name !== undefined) await assertNameFree(userId, input.name, id);

  const row = await prisma.label
    .update({ where: { id, userId }, data: input, select: labelSelect })
    .catch((err) => {
      if (isUniqueViolation(err)) throw labelExists();
      throw err;
    });
  return toDto(row);
}

export async function deleteLabel(userId: string, id: string) {
  await assertOwned(userId, id);
  // The join rows go with it (cascade). The tasks themselves are untouched.
  await prisma.label.delete({ where: { id, userId } });
}