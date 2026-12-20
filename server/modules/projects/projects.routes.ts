import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validate } from "../../middleware/validate";
import * as sectionsController from "../sections/sections.controller";
import { createSectionSchema } from "../sections/sections.schemas";
import * as projectsController from "./projects.controller";
import { createProjectSchema, updateProjectSchema } from "./projects.schemas";

export const projectsRouter = Router();

projectsRouter.use(authenticate);

projectsRouter.get("/", projectsController.list);
projectsRouter.post("/", validate(createProjectSchema), projectsController.create);
projectsRouter.get("/:id", projectsController.get);
projectsRouter.patch("/:id", validate(updateProjectSchema), projectsController.update);
projectsRouter.delete("/:id", projectsController.remove);

// Sections are created under a project, so the URL says so
projectsRouter.post("/:id/sections", validate(createSectionSchema), sectionsController.create);