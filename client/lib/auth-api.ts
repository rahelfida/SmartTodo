import { User } from "@/types";
import { ApiError } from "./api-error";

// TEMPORARY: replaced by real fetch() calls once the backend exists.
// The function signatures stay the same, so nothing else changes.
const SESSION_KEY = "mock_session";
const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

export async function register(input: { name: string; email: string; password: string }): Promise<User> {
  await delay();
  if (input.email.toLowerCase() === "taken@example.com") {
    throw new ApiError(409, "An account with this email already exists");
  }
  const user: User = { id: crypto.randomUUID(), name: input.name, email: input.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function login(input: { email: string; password: string }): Promise<User> {
  await delay();
  if (input.password !== "password123") {
    throw new ApiError(401, "Invalid email or password");
  }
  const user: User = { id: "u1", name: input.email.split("@")[0], email: input.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function logout(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}

// Real version: POST /auth/refresh using the httpOnly cookie
export async function getSession(): Promise<User | null> {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}