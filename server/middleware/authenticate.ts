import { RequestHandler } from "express";
import { verifyAccessToken } from "../lib/tokens";
import { AppError } from "../utils/AppError";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication required", "UNAUTHENTICATED");
  }

  try {
    const { userId } = verifyAccessToken(header.slice("Bearer ".length));
    req.user = { id: userId };
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token", "INVALID_TOKEN");
  }
};