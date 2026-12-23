"use client";
/**
 * API client.
 *
 * Sessions follow the auth design (docs: vahan-souq-auth, section 4): tokens live in HttpOnly cookies, never in
 * JavaScript. Every state-changing call sends the X-CSRF-Token header (read from the readable `vs_csrf` cookie).
 * When a call comes back 401 because the access token expired, the client refreshes once (single-flight: parallel
 * calls wait for the same refresh) and retries the original request once. If the refresh fails, the user is signed out.
 *
 * Frontend-only mode: requests are answered in the browser by ../mock/api (demo data in localStorage), and
 * ../mock/cookies stands in for the browser's cookie store. The original fetch-based client is kept in
 * _archive/frontend-api-client at the project root; see its README to reconnect the real API.
 */
import { useAuth } from "../store/auth-store";
import { mockRequest, MockHttpError, type MockCreds } from "../mock/api";
import { applySetCookies, CSRF_COOKIE, readCookie, readJar } from "../mock/cookies";

/** An RFC 9457 problem: `message` is its `detail`; `code` is the machine-readable reason (e.g. token_expired). */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    /** Seconds to wait, from the Retry-After header on a 429. */
    public retryAfter?: number,
    public body?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export type ApiInit = Omit<RequestInit, "body"> & {
  json?: unknown;
  /** Sent as Authorization: Bearer … (the registration token for POST /customers). */
  bearer?: string;
  /** Sent as Idempotency-Key, so a retried create doesn't create twice. */
  idempotencyKey?: string;
};

const REFRESH_PATH = "/auth/token/refresh";
const STATE_CHANGING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
/** Login and refresh calls: a 401 from these is an answer, not an expired session. */
const PUBLIC_AUTH = /^\/auth\/(customer|staff|token)\//;
/** 401 codes that a refresh can fix. (A plain 401 without a code is treated the same.) */
const REFRESHABLE = new Set(["token_expired", "unauthenticated", undefined]);

async function send<T>(method: string, path: string, init: ApiInit): Promise<T> {
  const jar = readJar();
  const creds: MockCreds = {
    at: jar.at,
    rt: path === REFRESH_PATH ? jar.rt : null, // the refresh cookie is scoped to the refresh path
    csrf: STATE_CHANGING.has(method) ? readCookie(CSRF_COOKIE) : null,
    authorization: init.bearer ? `Bearer ${init.bearer}` : null,
    idempotencyKey: init.idempotencyKey ?? null,
  };
  try {
    return applySetCookies((await mockRequest(method, path, init.json as Record<string, unknown> | undefined, creds)) as T);
  } catch (e) {
    if (e instanceof MockHttpError) throw new ApiError(e.status, e.message, e.code, e.retryAfter, e.extra);
    throw e;
  }
}

let refreshing: Promise<boolean> | null = null;

/** Rotates the session cookies. Single-flight: concurrent callers share one refresh. Resolves false if the session is over. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= send("POST", REFRESH_PATH, {})
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const needsRefresh = (e: unknown, path: string) => e instanceof ApiError && e.status === 401 && !PUBLIC_AUTH.test(path) && REFRESHABLE.has(e.code);

export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  try {
    return await send<T>(method, path, init);
  } catch (e) {
    if (!needsRefresh(e, path)) {
      if (e instanceof ApiError && e.status === 401 && e.code === "session_ended") useAuth.getState().clear();
      throw e;
    }
    if (!(await refreshSession())) {
      useAuth.getState().clear();
      throw e;
    }
    try {
      return await send<T>(method, path, init); // retry once
    } catch (again) {
      if (again instanceof ApiError && again.status === 401 && again.code !== "reauth_required") useAuth.getState().clear();
      throw again;
    }
  }
}

/** A fresh Idempotency-Key. */
export const idempotencyKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function qs(params: Record<string, string | number | boolean | undefined | null | string[]>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) continue;
    sp.set(k, Array.isArray(v) ? v.join(",") : String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
