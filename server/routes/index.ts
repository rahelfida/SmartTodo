import { Router } from "express";
import { healthRouter } from "./health";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
// Next: apiRouter.use("/auth", authRouter), "/tasks", "/projects", ...