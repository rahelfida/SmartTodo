import { Router } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/AppError";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    throw new AppError(503, "Database unavailable", "DB_UNAVAILABLE");
  }
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});