"use client";
import { useAuth } from "../store/auth-store";
import { mockRequest, MockHttpError } from "../mock/api";

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
  }
}

let refreshing: Promise<string | null> | null = null;

/**
 * Frontend-only mode: the NestJS backend is archived, so requests are answered in the browser by
 * ./mock/api (demo data, persisted in localStorage). The original fetch-based client is kept in
 * _archive/frontend-api-client at the project root; see its README to reconnect the real API.
 */
async function send<T>(method: string, path: string, json: unknown, token: string | null): Promise<T> {
  try {
    return (await mockRequest(method, path, json as Record<string, unknown> | undefined, token)) as T;
  } catch (e) {
    if (e instanceof MockHttpError) throw new ApiError(e.status, e.message, { message: e.message });
    throw e;
  }
}

/** Restores the demo session (stands in for the HttpOnly refresh cookie). */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= send<{ accessToken: string }>("POST", "/auth/refresh", {}, null)
    .then((body) => {
      useAuth.getState().setToken(body.accessToken);
      return body.accessToken;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** API client. Same signature as the network client, so call sites are unchanged. */
export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const token = useAuth.getState().accessToken;
  try {
    return await send<T>((init.method ?? "GET").toUpperCase(), path, init.json, token);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && token) useAuth.getState().clear();
    throw e;
  }
}

export function qs(params: Record<string, string | number | boolean | undefined | null | string[]>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) continue;
    sp.set(k, Array.isArray(v) ? v.join(",") : String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
