import { User } from "@/types";
import { ApiError } from "./api-error";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export interface AuthPayload {
  user: User;
  accessToken: string;
}

// The access token lives in memory only. A page refresh clears it, and the
// httpOnly refresh cookie is used to get a new one.
let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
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
      credentials: "include", // send and receive the refresh-token cookie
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

// --- Token refresh, with one shared request at a time ---

let refreshPromise: Promise<AuthPayload | null> | null = null;

async function doRefresh(): Promise<AuthPayload | null> {
  const res = await rawFetch("/auth/refresh", { method: "POST", auth: false }, null);
  if (res.status === 401) {
    accessToken = null;
    return null; // no valid session
  }
  if (!res.ok) throw await toApiError(res);

  const data = (await res.json()) as AuthPayload;
  accessToken = data.accessToken;
  return data;
}

export function refreshSession(): Promise<AuthPayload | null> {
  refreshPromise ??= doRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

// --- The function the whole app uses ---

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let res = await rawFetch(path, options, accessToken);

  // Expired access token: refresh once, then retry the request once
  if (res.status === 401 && options.auth !== false) {
    const session = await refreshSession();
    if (session) res = await rawFetch(path, options, session.accessToken);
  }

  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}