import { Request, Response } from "express";
import { idParamSchema } from "../../utils/schemas";
import { SectionInput } from "./sections.schemas";
import * as sectionsService from "./sections.service";

// POST /projects/:id/sections  (the id is the PROJECT's id)
export async function create(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const section = await sectionsService.createSection(req.user!.id, id, req.body as SectionInput);
  res.status(201).json({ section });
}

export async function rename(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const section = await sectionsService.renameSection(req.user!.id, id, req.body as SectionInput);
  res.json({ section });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await sectionsService.deleteSection(req.user!.id, id);
  res.status(204).send();
}