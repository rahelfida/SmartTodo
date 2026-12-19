import { User } from "@/types";
import { ApiError } from "./api-error";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export interface AuthPayload {
  user: User;
  accessToken: string;
}

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

// Who THIS tab believes is logged in. If a refresh ever returns a different
// user (e.g. another account was logged in from another tab), we refuse it.
let sessionUserId: string | null = null;
export const setSessionUserId = (id: string | null) => {
  sessionUserId = id;
};

// Called when the session is definitely over (refresh failed mid-use)
let onUnauthenticated: (() => void) | null = null;
export const setUnauthenticatedHandler = (fn: (() => void) | null) => {
  onUnauthenticated = fn;
};

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean; // false for login/register/logout: no token, no refresh-and-retry
}

async function rawFetch(path: string, options: RequestOptions, token: string | null) {
  const { method = "GET", body, auth = true } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  try {
    return await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection.", "NETWORK_ERROR");
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  try {
    const data = await res.json();
    const e = data?.error;
    return new ApiError(res.status, e?.message ?? res.statusText, e?.code ?? "ERROR", e?.details);
  } catch {
    return new ApiError(res.status, res.statusText || "Request failed");
  }
}

let refreshPromise: Promise<AuthPayload | null> | null = null;

async function doRefresh(): Promise<AuthPayload | null> {
  const res = await rawFetch("/auth/refresh", { method: "POST", auth: false }, null);
  if (res.status === 401) {
    accessToken = null;
    return null;
  }
  if (!res.ok) throw await toApiError(res);

  const data = (await res.json()) as AuthPayload;

  // The cookie now belongs to someone else: never adopt their session in this tab
  if (sessionUserId && data.user.id !== sessionUserId) {
    accessToken = null;
    return null;
  }

  accessToken = data.accessToken;
  return data;
}

export function refreshSession(): Promise<AuthPayload | null> {
  refreshPromise ??= doRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let res = await rawFetch(path, options, accessToken);

  if (res.status === 401 && options.auth !== false) {
    const session = await refreshSession();
    if (session) {
      res = await rawFetch(path, options, session.accessToken);
    } else {
      onUnauthenticated?.(); // session is over: the app logs the user out
    }
  }

  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}