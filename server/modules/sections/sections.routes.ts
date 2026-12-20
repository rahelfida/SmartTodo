import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as sectionsController from "./sections.controller";
import { updateSectionSchema } from "./sections.schemas";

export const sectionsRouter = Router();

sectionsRouter.use(authenticate);

sectionsRouter.patch("/:id", validate(updateSectionSchema), sectionsController.rename);
sectionsRouter.delete("/:id", sectionsController.remove);