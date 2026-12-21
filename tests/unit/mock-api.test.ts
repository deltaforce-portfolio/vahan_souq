// @vitest-environment jsdom
/**
 * The mock API stands in for the archived backend, so its access rules are the contract the UI relies on.
 * These tests pin that contract down; the real backend must enforce the same rules server-side.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MockHttpError, mockRequest, resetDemoData } from "@/lib/mock/api";

type Page<T> = { items: T[]; total: number; page: number; pageSize: number };

// mockRequest waits up to 300 ms to feel like a network; fake timers keep the suite fast.
async function call<T = unknown>(method: string, path: string, body?: Record<string, unknown>, token: string | null = null): Promise<T> {
  // Settle into a result object first, so a rejection while timers run is never "unhandled".
  const p = mockRequest(method, path, body, token).then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await vi.runAllTimersAsync();
  const r = await p;
  if (!r.ok) throw r.error;
  return r.value as T;
}
async function status(method: string, path: string, body?: Record<string, unknown>, token: string | null = null): Promise<number> {
  try {
    await call(method, path, body, token);
    return 200;
  } catch (e) {
    if (e instanceof MockHttpError) return e.status;
    throw e;
  }
}
async function login(identifier: string, password: string): Promise<string> {
  return (await call<{ accessToken: string }>("POST", "/auth/login", { identifier, password })).accessToken;
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  resetDemoData();
});

describe("public endpoints", () => {
  it("lists only LIVE/BOOKED cars and paginates", async () => {
    const res = await call<Page<{ status: string }>>("GET", "/public/vehicles?pageSize=5");
    expect(res.items.length).toBeLessThanOrEqual(5);
    expect(res.items.every((c) => ["LIVE", "BOOKED"].includes(c.status))).toBe(true);
  });

  it("clamps page size to 100", async () => {
    expect((await call<Page<unknown>>("GET", "/public/vehicles?pageSize=5000")).pageSize).toBe(100);
  });

  it("sorts by price ascending", async () => {
    const { items } = await call<Page<{ expectedPrice: number }>>("GET", "/public/vehicles?sort=price_asc&pageSize=100");
    const prices = items.map((c) => c.expectedPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("does not leak internal dealer fields on cards", async () => {
    const { items } = await call<Page<Record<string, unknown>>>("GET", "/public/vehicles?pageSize=1");
    expect(Object.keys(items[0].dealer as object).sort()).toEqual(["businessName", "id", "slug"]);
  });
});

describe("authentication", () => {
  it("rejects a wrong password", async () => {
    expect(await status("POST", "/auth/login", { identifier: "+919999999999", password: "nope" })).toBe(401);
  });

  it("rejects a wrong OTP", async () => {
    expect(await status("POST", "/auth/otp/verify", { phone: "9876543210", code: "000000" })).toBe(400);
  });

  it("signs in a new phone number as a customer", async () => {
    const res = await call<{ user: { role: string } }>("POST", "/auth/otp/verify", { phone: "9876543210", code: "123456" });
    expect(res.user.role).toBe("CUSTOMER");
  });

  it("requires a session for protected endpoints", async () => {
    expect(await status("GET", "/auth/me")).toBe(401);
    expect(await status("GET", "/auth/me", undefined, "forged-token")).toBe(401);
  });

  it("refuses a dealer sign-up for a phone that already has an account", async () => {
    expect(await status("POST", "/dealers/register", { phone: "+919000000100", otpCode: "123456", name: "X", businessName: "X", password: "x", cityId: "c1" })).toBe(409);
  });
});

describe("authorization", () => {
  it("keeps customers and engineers out of admin endpoints", async () => {
    const customer = (await call<{ accessToken: string }>("POST", "/auth/otp/verify", { phone: "9876543210", code: "123456" })).accessToken;
    const engineer = await login("+919000000200", "Engineer123");
    for (const token of [customer, engineer]) {
      expect(await status("GET", "/admin/dealers", undefined, token)).toBe(403);
      expect(await status("POST", "/admin/vehicles/v1/approve", {}, token)).toBe(403);
    }
  });

  it("lets an admin approve a dealer", async () => {
    const admin = await login("+919999999999", "Admin123");
    expect(await status("POST", "/admin/dealers/d3/approve", { planId: "p2" }, admin)).toBe(200);
    const { items } = await call<Page<{ id: string; status: string }>>("GET", "/admin/dealers?status=ACTIVE", undefined, admin);
    expect(items.some((d) => d.id === "d3")).toBe(true);
  });

  it("masks lead phone numbers until revealed", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const { items } = await call<Page<{ id: string; phone: string; phoneMasked: boolean }>>("GET", "/leads", undefined, dealer);
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((l) => l.phoneMasked && l.phone.includes("XXXXX"))).toBe(true);
    const revealed = await call<{ phone: string }>("POST", `/leads/${items[0].id}/reveal-phone`, {}, dealer);
    expect(revealed.phone).toMatch(/^\+91\d{10}$/);
  });

  it("does not let a dealer touch another dealer's leads", async () => {
    const dealer = await login("+919000000100", "Dealer123"); // owns d1; lead l5 belongs to d2
    expect(await status("POST", "/leads/l5/reveal-phone", {}, dealer)).toBe(404);
    expect(await status("POST", "/leads/l5/status", { status: "LOST" }, dealer)).toBe(404);
    const { items } = await call<Page<{ id: string }>>("GET", "/leads", undefined, dealer);
    expect(items.some((l) => l.id === "l5")).toBe(false);
  });
});

describe("call-back requests", () => {
  const body = { service: "LOAN_USED", name: "Priya", phone: "98765 43210", pincode: "641004" };

  it("validates on the API side too", async () => {
    expect(await status("POST", "/public/service-requests", { ...body, pincode: "12" })).toBe(400);
    expect(await status("POST", "/public/service-requests", { ...body, service: "NOPE" })).toBe(400);
  });

  it("accepts a request and de-duplicates a repeat for the same service", async () => {
    const first = await call<{ requestId: string; duplicate: boolean }>("POST", "/public/service-requests", body);
    const again = await call<{ requestId: string; duplicate: boolean }>("POST", "/public/service-requests", { ...body, phone: "+919876543210" });
    const other = await call<{ requestId: string; duplicate: boolean }>("POST", "/public/service-requests", { ...body, service: "INSURANCE_RENEWAL" });
    expect(first.duplicate).toBe(false);
    expect(again).toEqual({ requestId: first.requestId, duplicate: true });
    expect(other.duplicate).toBe(false);
  });
});

describe("leads", () => {
  it("de-duplicates an enquiry from the same phone for the same car", async () => {
    const body = { vehicleId: "v1", name: "Test", phone: "98765 43210" };
    const first = await call<{ duplicate: boolean; leadId: string }>("POST", "/public/leads", body);
    const second = await call<{ duplicate: boolean; leadId: string }>("POST", "/public/leads", body);
    expect(first.duplicate).toBe(false);
    expect(second.duplicate).toBe(true);
    expect(second.leadId).toBe(first.leadId);
  });
});
