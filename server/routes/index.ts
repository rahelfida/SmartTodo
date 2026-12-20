import { Router } from "express";
import { healthRouter } from "./health";
import { AppError } from "../utils/AppError";
import { authRouter } from "../modules/auth/auth.routes";
import { tasksRouter } from "../modules/tasks/tasks.routes";
import { projectsRouter } from "../modules/projects/projects.routes";
import { sectionsRouter } from "../modules/sections/sections.routes";
import { labelsRouter } from "../modules/labels/labels.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/tasks", tasksRouter);
apiRouter.use("/projects", projectsRouter);
apiRouter.use("/sections", sectionsRouter);
apiRouter.use("/labels", labelsRouter);

apiRouter.get("/boom-sync", () => {
  throw new Error("sync failure");
});

apiRouter.get("/boom-async", async () => {
  throw new AppError(418, "I'm a teapot", "TEAPOT");
});
// Next: apiRouter.use("/auth", authRouter), "/tasks", "/projects", ...