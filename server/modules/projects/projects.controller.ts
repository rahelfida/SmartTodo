import { Request, Response } from "express";
import { idParamSchema } from "../../utils/schemas";
import { CreateProjectInput, UpdateProjectInput } from "./projects.schemas";
import * as projectsService from "./projects.service";

export async function list(req: Request, res: Response) {
  res.json({ projects: await projectsService.listProjects(req.user!.id) });
}

export async function get(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json({ project: await projectsService.getProject(req.user!.id, id) });
}

export async function create(req: Request, res: Response) {
  const project = await projectsService.createProject(req.user!.id, req.body as CreateProjectInput);
  res.status(201).json({ project });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const project = await projectsService.updateProject(req.user!.id, id, req.body as UpdateProjectInput);
  res.json({ project });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await projectsService.deleteProject(req.user!.id, id);
  res.status(204).send();
}