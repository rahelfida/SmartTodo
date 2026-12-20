import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as labelsController from "./labels.controller";
import { createLabelSchema, updateLabelSchema } from "./labels.schemas";

export const labelsRouter = Router();

labelsRouter.use(authenticate);

labelsRouter.get("/", labelsController.list);
labelsRouter.post("/", validate(createLabelSchema), labelsController.create);
labelsRouter.patch("/:id", validate(updateLabelSchema), labelsController.update);
labelsRouter.delete("/:id", labelsController.remove);