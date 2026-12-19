import bcrypt from "bcryptjs";
import { env } from "../../config/env";
import { hashPassword, verifyPassword } from "../../lib/password";
import { prisma } from "../../lib/prisma";
import { generateRefreshToken, hashToken, signAccessToken } from "../../lib/tokens";
import { AppError } from "../../utils/AppError";
import { isUniqueViolation } from "../../utils/prismaErrors";
import { LoginInput, RegisterInput } from "./auth.schemas";

// Only these fields are ever sent to the client. passwordHash never leaves the server.
const publicUser = { id: true, name: true, email: true } as const;

// Used so a login for an unknown email takes as long as one for a known email
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);

const unauthenticated = () =>
  new AppError(401, "Session expired, please log in again", "UNAUTHENTICATED");

const emailTaken = () =>
  new AppError(409, "An account with this email already exists", "EMAIL_TAKEN");

async function issueSession(userId: string) {
  const refreshToken = generateRefreshToken();
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000),
    },
  });
  return { accessToken: signAccessToken(userId), refreshToken };
}

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) throw emailTaken();

  const passwordHash = await hashPassword(input.password);

  // Creates the user AND their Inbox in one database operation
  const user = await prisma.user
    .create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        projects: { create: { name: "Inbox", isInbox: true } },
      },
      select: publicUser,
    })
    .catch((err) => {
      // Two simultaneous sign-ups can slip past the check above; the database still catches it
      if (isUniqueViolation(err)) throw emailTaken();
      throw err;
    });

  return { user, ...(await issueSession(user.id)) };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Always run a hash comparison, even for unknown emails (prevents timing-based user discovery)
  const valid = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    throw new AppError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const session = await issueSession(user.id);
  return { user: { id: user.id, name: user.name, email: user.email }, ...session };
}

export async function refresh(rawToken: string | undefined) {
  if (!rawToken) throw unauthenticated();

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
  });
  if (!stored || stored.expiresAt < new Date()) throw unauthenticated();

  // Atomically "claim" the token. Only one request can flip revokedAt from null.
  const claimed = await prisma.refreshToken.updateMany({
    where: { id: stored.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (claimed.count === 0) {
    // This token was already used. Either a bug or a stolen token: end ALL sessions for the user.
    await prisma.refreshToken.updateMany({
      where: { userId: stored.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AppError(401, "Session expired, please log in again", "TOKEN_REUSED");
  }

  const user = await prisma.user.findUnique({
    where: { id: stored.userId },
    select: publicUser,
  });
  if (!user) throw unauthenticated();

  return { user, ...(await issueSession(user.id)) };
}

export async function logout(rawToken: string | undefined) {
  if (!rawToken) return;
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(rawToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUser });
  if (!user) throw unauthenticated();
  return user;
}