import { z } from "zod";

export const idParamSchema = z.object({ id: z.string().uuid() });

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color must look like #ff0000");