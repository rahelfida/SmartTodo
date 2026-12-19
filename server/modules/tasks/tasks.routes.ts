import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as tasksController from "./tasks.controller";
import { createTaskSchema, updateTaskSchema } from "./tasks.schemas";

export const tasksRouter = Router();

tasksRouter.use(authenticate); // every task route requires a logged-in user

tasksRouter.get("/", tasksController.list);
tasksRouter.post("/", validate(createTaskSchema), tasksController.create);
tasksRouter.patch("/:id", validate(updateTaskSchema), tasksController.update);
tasksRouter.post("/:id/complete", tasksController.complete);
tasksRouter.post("/:id/reopen", tasksController.reopen);
tasksRouter.delete("/:id", tasksController.remove);