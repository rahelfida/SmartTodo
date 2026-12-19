import { Request, Response } from "express";
import {
  CreateTaskInput,
  UpdateTaskInput,
  idParamSchema,
  listTasksQuerySchema,
} from "./tasks.schemas";
import * as tasksService from "./tasks.service";

export async function list(req: Request, res: Response) {
  const query = listTasksQuerySchema.parse(req.query);
  const tasks = await tasksService.listTasks(req.user!.id, query);
  res.json({ tasks });
}

export async function create(req: Request, res: Response) {
  const task = await tasksService.createTask(req.user!.id, req.body as CreateTaskInput);
  res.status(201).json({ task });
}

export async function update(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  const task = await tasksService.updateTask(req.user!.id, id, req.body as UpdateTaskInput);
  res.json({ task });
}

export async function complete(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json({ task: await tasksService.completeTask(req.user!.id, id) });
}

export async function reopen(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  res.json({ task: await tasksService.reopenTask(req.user!.id, id) });
}

export async function remove(req: Request, res: Response) {
  const { id } = idParamSchema.parse(req.params);
  await tasksService.deleteTask(req.user!.id, id);
  res.status(204).send();
}