import { z } from "zod";

const name = z.string().trim().min(1, "Name is required").max(100, "Name is too long");
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color must look like #ff0000");

export const createProjectSchema = z.object({ name, color: color.optional() });

export const updateProjectSchema = z
  .object({ name, color, isFavorite: z.boolean() })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;