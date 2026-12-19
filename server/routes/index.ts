import { Router } from "express";
import { healthRouter } from "./health";
import { AppError } from "../utils/AppError";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);

apiRouter.get("/boom-sync", () => {
  throw new Error("sync failure");
});

apiRouter.get("/boom-async", async () => {
  throw new AppError(418, "I'm a teapot", "TEAPOT");
});
// Next: apiRouter.use("/auth", authRouter), "/tasks", "/projects", ...