import { CookieOptions, Request, Response } from "express";
import { env } from "../../config/env";
import * as authService from "./auth.service";
import { LoginInput, RegisterInput } from "./auth.schemas";

const COOKIE_NAME = "refresh_token";
const isProd = env.NODE_ENV === "production";

const cookieOptions: CookieOptions = {
  httpOnly: true,                    // JavaScript cannot read it, which blocks theft via XSS
  secure: isProd,                    // HTTPS only in production
  sameSite: isProd ? "none" : "lax", // production: frontend and API live on different domains
  path: "/api/v1/auth",              // the browser only sends it to auth endpoints
};

function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86_400_000,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

export async function register(req: Request, res: Response) {
  const { user, accessToken, refreshToken } = await authService.register(req.body as RegisterInput);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ user, accessToken });
}

export async function login(req: Request, res: Response) {
  const { user, accessToken, refreshToken } = await authService.login(req.body as LoginInput);
  setRefreshCookie(res, refreshToken);
  res.json({ user, accessToken });
}

export async function refresh(req: Request, res: Response) {
  try {
    const { user, accessToken, refreshToken } = await authService.refresh(req.cookies?.[COOKIE_NAME]);
    setRefreshCookie(res, refreshToken);
    res.json({ user, accessToken });
  } catch (err) {
    clearRefreshCookie(res); // a bad cookie is useless, so remove it
    throw err;
  }
}

export async function logout(req: Request, res: Response) {
  await authService.logout(req.cookies?.[COOKIE_NAME]);
  clearRefreshCookie(res);
  res.status(204).send();
}

export async function me(req: Request, res: Response) {
  const user = await authService.getMe(req.user!.id);
  res.json({ user });
}