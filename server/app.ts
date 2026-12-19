import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { apiRouter } from "./routes";
import cookieParser from "cookie-parser";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());   

app.use("/api/v1", apiRouter);

// These two MUST come last, after all routes
app.use(notFound);
app.use(errorHandler);