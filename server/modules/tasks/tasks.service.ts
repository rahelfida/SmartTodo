import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from "./tasks.schemas";

// Labels arrive in the labels phase. The shape is ready now so the API won't change later.
const taskInclude = {
  labels: { select: { label: { select: { id: true, name: true, color: true } } } },
} satisfies Prisma.TaskInclude;

type TaskWithLabels = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;

// Flatten the join table and hide userId, so the response matches our frontend's Task type
function toDto(task: TaskWithLabels) {
  const { userId: _userId, labels, ...rest } = task;
  return { ...rest, labels: labels.map((l) => l.label) };
}

// --- Ownership helpers: every lookup includes the userId ---

async function getOwnedTask(userId: string, id: string) {
  const task = await prisma.task.findFirst({ where: { id, userId } });
  if (!task) throw new AppError(404, "Task not found", "TASK_NOT_FOUND");
  return task;
}

async function getInboxId(userId: string) {
  const inbox = await prisma.project.findFirst({
    where: { userId, isInbox: true },
    select: { id: true },
  });
  if (!inbox) throw new AppError(500, "Inbox project is missing", "INBOX_MISSING");
  return inbox.id;
}

async function resolveProjectId(userId: string, ref: string | undefined) {
  if (ref === undefined || ref === "inbox") return getInboxId(userId);
  const project = await prisma.project.findFirst({
    where: { id: ref, userId },
    select: { id: true },
  });
  if (!project) throw new AppError(404, "Project not found", "PROJECT_NOT_FOUND");
  return project.id;
}

async function assertSectionInProject(sectionId: string | null, projectId: string) {
  if (!sectionId) return;
  const section = await prisma.section.findFirst({
    where: { id: sectionId, projectId },
    select: { id: true },
  });
  if (!section) throw new AppError(404, "Section not found in this project", "SECTION_NOT_FOUND");
}

// --- Operations ---

export async function listTasks(userId: string, query: ListTasksQuery) {
  const where: Prisma.TaskWhereInput = { userId };

  if (query.projectId) where.projectId = await resolveProjectId(userId, query.projectId);
  if (query.status === "open") where.completedAt = null;
  if (query.status === "done") where.completedAt = { not: null };
  if (query.dueBy || query.dueAfter) {
    where.dueDate = {
      ...(query.dueBy ? { lte: query.dueBy } : {}),
      ...(query.dueAfter ? { gt: query.dueAfter } : {}),
    };
  }

  const tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return tasks.map(toDto);
}

export async function createTask(userId: string, input: CreateTaskInput) {
  let projectId: string;
  let sectionId: string | null = input.sectionId ?? null;
  let parentId: string | null = null;

  if (input.parentId) {
    // A subtask always lives in its parent's project and section
    const parent = await getOwnedTask(userId, input.parentId);
    if (parent.parentId) {
      throw new AppError(400, "Subtasks cannot have their own subtasks", "INVALID_PARENT");
    }
    parentId = parent.id;
    projectId = parent.projectId;
    sectionId = parent.sectionId;
  } else {
    projectId = await resolveProjectId(userId, input.projectId);
    await assertSectionInProject(sectionId, projectId);
  }

  const task = await prisma.task.create({
    data: {
      userId,
      projectId,
      sectionId,
      parentId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      dueDate: input.dueDate,
    },
    include: taskInclude,
  });
  return toDto(task);
}

export async function updateTask(userId: string, id: string, input: UpdateTaskInput) {
  const task = await getOwnedTask(userId, id);
  const { projectId: projectRef, sectionId: sectionInput, ...plain } = input;

  const data: Prisma.TaskUncheckedUpdateInput = { ...plain };
  const moving = projectRef !== undefined || sectionInput !== undefined;

  if (!moving) {
    const updated = await prisma.task.update({
      where: { id, userId },
      data,
      include: taskInclude,
    });
    return toDto(updated);
  }

  if (task.parentId) {
    throw new AppError(400, "Move the parent task instead", "INVALID_MOVE");
  }

  const targetProjectId =
    projectRef !== undefined ? await resolveProjectId(userId, projectRef) : task.projectId;
  const projectChanged = targetProjectId !== task.projectId;
  // Changing project clears the section, unless the request names a new one
  const targetSectionId =
    sectionInput !== undefined ? sectionInput : projectChanged ? null : task.sectionId;

  await assertSectionInProject(targetSectionId, targetProjectId);
  data.projectId = targetProjectId;
  data.sectionId = targetSectionId;

  // Both writes succeed together or neither does. Subtasks follow their parent.
  const [updated] = await prisma.$transaction([
    prisma.task.update({ where: { id, userId }, data, include: taskInclude }),
    prisma.task.updateMany({
      where: { parentId: id, userId },
      data: { projectId: targetProjectId, sectionId: targetSectionId },
    }),
  ]);
  return toDto(updated);
}

export async function completeTask(userId: string, id: string) {
  await getOwnedTask(userId, id);
  const now = new Date();

  // Completing a parent also completes its open subtasks
  const [task] = await prisma.$transaction([
    prisma.task.update({ where: { id, userId }, data: { completedAt: now }, include: taskInclude }),
    prisma.task.updateMany({
      where: { parentId: id, userId, completedAt: null },
      data: { completedAt: now },
    }),
  ]);
  return toDto(task);
}

export async function reopenTask(userId: string, id: string) {
  await getOwnedTask(userId, id);
  const task = await prisma.task.update({
    where: { id, userId },
    data: { completedAt: null },
    include: taskInclude,
  });
  return toDto(task);
}

export async function deleteTask(userId: string, id: string) {
  await getOwnedTask(userId, id);
  await prisma.task.delete({ where: { id, userId } }); // subtasks cascade away
}