"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@/types";
import * as authApi from "./auth-api";

type Status = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  user: User | null;
  status: Status;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  // On first load, ask: is there an existing session?
  useEffect(() => {
  let cancelled = false;

  authApi
    .getSession()
    .catch(() => null) // server unreachable: treat as logged out
    .then((u) => {
      if (cancelled) return;
      setUser(u);
      setStatus(u ? "authenticated" : "unauthenticated");
    });

  return () => {
    cancelled = true;
  };
}, []);

  async function login(input: { email: string; password: string }) {
    const u = await authApi.login(input);
    setUser(u);
    setStatus("authenticated");
  }

  async function register(input: { name: string; email: string; password: string }) {
    const u = await authApi.register(input);
    setUser(u);
    setStatus("authenticated");
  }

  async function logout() {
  try {
    await authApi.logout();
  } finally {
    setUser(null);
    setStatus("unauthenticated");
  }
}

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
