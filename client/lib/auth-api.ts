import { User } from "@/types";
import { api, AuthPayload, refreshSession, setAccessToken } from "./api";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export async function register(input: RegisterInput): Promise<User> {
  const data = await api<AuthPayload>("/auth/register", { method: "POST", body: input, auth: false });
  setAccessToken(data.accessToken);
  return data.user;
}

export async function login(input: LoginInput): Promise<User> {
  const data = await api<AuthPayload>("/auth/login", { method: "POST", body: input, auth: false });
  setAccessToken(data.accessToken);
  return data.user;
}

export async function logout(): Promise<void> {
  try {
    await api<void>("/auth/logout", { method: "POST", auth: false });
  } finally {
    setAccessToken(null);
  }
}

// On page load: is there a valid refresh cookie?
export async function getSession(): Promise<User | null> {
  const session = await refreshSession();
  return session?.user ?? null;
}