import { z } from "zod";

// "inbox" is an alias the API resolves to the user's Inbox project
const projectRef = z.union([z.literal("inbox"), z.string().uuid()]);

const fields = {
  title: z.string().trim().min(1, "Title is required").max(500, "Title is too long"),
  description: z.string().max(5000, "Description is too long"),
  priority: z.number().int().min(1).max(4),
  dueDate: z.string().datetime().nullable(), // ISO string, e.g. 2026-12-25T00:00:00.000Z
  projectId: projectRef,
  sectionId: z.string().uuid().nullable(),
    labelIds: z.array(z.string().uuid()).max(20),
};

export const createTaskSchema = z.object({
  title: fields.title,
  description: fields.description.default(""),
  priority: fields.priority.default(4),
  dueDate: fields.dueDate.default(null),
  projectId: fields.projectId.optional(), // omitted means Inbox
  sectionId: fields.sectionId.optional(),
  parentId: z.string().uuid().optional(), // set when creating a subtask
    labelIds: fields.labelIds.default([]),
});

export const updateTaskSchema = z
  .object(fields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const listTasksQuerySchema = z.object({
  projectId: projectRef.optional(),
  status: z.enum(["open", "done", "all"]).default("open"),
  dueBy: z.string().datetime().optional(),    // due on or before this moment
  dueAfter: z.string().datetime().optional(), // due strictly after this moment
  labelId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  q: z.string().trim().min(1).max(100).optional(),
  priority: z.coerce.number().int().min(1).max(4).optional(),
  noDate: z.literal("true").optional(), // tasks with no due date
});

export { idParamSchema } from "../../utils/schemas";

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;