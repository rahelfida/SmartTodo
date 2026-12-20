import { Request, Response } from "express";
import { idParamSchema } from "../../utils/schemas";
import { CreateLabelInput, UpdateLabelInput } from "./labels.schemas";
import * as labelsService from "./labels.service";

export async function list(req: Request, res: Response) {
  res.json({ labels: await labelsService.listLabels(req.user!.id) });
}

export async function create(req: Request, res: Response) {
  const label = await labelsService.createLabel(req.user!.id, req.body as CreateLabelInput);
  res.status(201).json({ label });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const label = await labelsService.updateLabel(req.user!.id, id, req.body as UpdateLabelInput);
  res.json({ label });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await labelsService.deleteLabel(req.user!.id, id);
  res.status(204).send();
}