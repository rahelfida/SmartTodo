import { z } from "zod";
import { hexColor } from "../../utils/schemas";

const name = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(30, "Name is too long")
  .regex(/^[\p{L}\p{N}_-]+$/u, "Use letters, numbers, - and _ only (no spaces)");

export const createLabelSchema = z.object({ name, color: hexColor.optional() });

export const updateLabelSchema = z
  .object({ name, color: hexColor })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export type CreateLabelInput = z.infer<typeof createLabelSchema>;
export type UpdateLabelInput = z.infer<typeof updateLabelSchema>;