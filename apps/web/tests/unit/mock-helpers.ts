/**
 * Test helpers for the demo API: call it as the browser would, and sign in seed users the way they really sign in
 * (staff: email + password + SMS code; customers: mobile OTP). A signed-in user is their cookies + CSRF token.
 */
import { vi } from "vitest";
import { MockHttpError, mockRequest, type MockCreds } from "@/lib/mock/api";
import { USERS } from "@/lib/mock/data";

export type Creds = MockCreds | null;

// mockRequest waits up to 300 ms to feel like a network; fake timers keep the suite fast.
export async function call<T = unknown>(method: string, path: string, body?: Record<string, unknown>, creds: Creds = null): Promise<T> {
  // Settle into a result object first, so a rejection while timers run is never "unhandled".
  const p = mockRequest(method, path, body, creds).then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await vi.runAllTimersAsync();
  const r = await p;
  if (!r.ok) throw r.error;
  return r.value as T;
}

export async function status(method: string, path: string, body?: Record<string, unknown>, creds: Creds = null): Promise<number> {
  try {
    await call(method, path, body, creds);
    return 200;
  } catch (e) {
    if (e instanceof MockHttpError) return e.status;
    throw e;
  }
}

/** The error a call fails with. */
export async function failure(method: string, path: string, body?: Record<string, unknown>, creds: Creds = null): Promise<MockHttpError> {
  try {
    await call(method, path, body, creds);
  } catch (e) {
    if (e instanceof MockHttpError) return e;
    throw e;
  }
  throw new Error(`${method} ${path} succeeded`);
}

type SetCookies = { __cookies?: { at?: string | null; rt?: string | null; csrf?: string | null } };
/** The session a response set, as the browser would send it back on later calls. */
export function credsOf(res: unknown): MockCreds & { rt: string | null } {
  const c = (res as SetCookies).__cookies;
  if (!c?.at) throw new Error("response set no session cookies");
  return { at: c.at, rt: c.rt ?? null, csrf: c.csrf ?? null };
}

export async function staffLogin(email: string, password: string) {
  const ch = await call<{ mfa_challenge_id: string; demo_code: string }>("POST", "/auth/staff/login", { email, password });
  return credsOf(await call("POST", "/auth/staff/mfa/verify", { mfa_challenge_id: ch.mfa_challenge_id, code: ch.demo_code }));
}

export async function otpLogin(phone: string, name: [string, string] = ["Test", "Buyer"]) {
  const ch = await call<{ challenge_id: string; demo_code: string }>("POST", "/auth/customer/otp/request", { phone });
  const res = await call<{ registration_required: boolean; registration_token?: string }>("POST", "/auth/customer/otp/verify", { challenge_id: ch.challenge_id, otp: ch.demo_code });
  if (!res.registration_required) return credsOf(res);
  return credsOf(await call("POST", "/customers", { first_name: name[0], last_name: name[1] }, { authorization: `Bearer ${res.registration_token}`, idempotencyKey: "test-key" }));
}

/** Signs in a seed user, found by phone. The password is only used for staff. */
export async function login(phone: string, password = "") {
  const u = USERS.find((x) => x.phone === phone);
  if (!u) throw new Error(`no seed user ${phone}`);
  return u.role === "CUSTOMER" ? otpLogin(phone) : staffLogin(u.email!, password);
}
