import { z } from "zod";

const name = z.string().trim().min(1, "Name is required").max(100, "Name is too long");

export const createSectionSchema = z.object({ name });
export const updateSectionSchema = z.object({ name });

export type SectionInput = z.infer<typeof createSectionSchema>;