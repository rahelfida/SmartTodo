"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { User } from "@/types";
import { setSessionUserId, setUnauthenticatedHandler } from "./api";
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
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  // The ONE place where "who is logged in" changes. Every change wipes cached data,
  // so one user's tasks can never appear on screen for another user.
  const applyUser = useCallback(
    async (u: User | null) => {
      await queryClient.cancelQueries();
      queryClient.clear();
      setSessionUserId(u?.id ?? null);
      setUser(u);
      setStatus(u ? "authenticated" : "unauthenticated");
    },
    [queryClient]
  );

  // Restore the session on page load
  useEffect(() => {
    let cancelled = false;
    authApi
      .getSession()
      .catch(() => null)
      .then((u) => {
        if (!cancelled) void applyUser(u);
      });
    return () => {
      cancelled = true;
    };
  }, [applyUser]);

  // If a refresh fails while the app is in use, log out instead of showing errors
  useEffect(() => {
    setUnauthenticatedHandler(() => void applyUser(null));
    return () => setUnauthenticatedHandler(null);
  }, [applyUser]);

  async function login(input: { email: string; password: string }) {
    await applyUser(await authApi.login(input));
  }

  async function register(input: { name: string; email: string; password: string }) {
    await applyUser(await authApi.register(input));
  }

  async function logout() {
    try {
      await authApi.logout();
    } finally {
      await applyUser(null); // even if the request failed, the UI logs out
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