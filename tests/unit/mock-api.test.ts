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

describe("customer area", () => {
  type Enquiry = { id: string; vehicle: { id: string } | null; dealer: { phone: string } | null };
  const otpLogin = async (phone: string) =>
    (await call<{ accessToken: string }>("POST", "/auth/otp/verify", { phone, code: "123456" })).accessToken;

  it("is for customers only", async () => {
    expect(await status("GET", "/me/enquiries")).toBe(401);
    const dealer = await login("+919000000100", "Dealer123");
    expect(await status("GET", "/me/enquiries", undefined, dealer)).toBe(403);
    expect(await status("GET", "/me/service-requests", undefined, dealer)).toBe(403);
  });

  it("lists only the signed-in customer's own enquiries, newest first, with the dealer's contact", async () => {
    const token = await login("+919000000300", "Customer123");
    const { items } = await call<Page<Enquiry & { createdAt: string }>>("GET", "/me/enquiries", undefined, token);
    expect(items.map((e) => e.id)).toEqual(["l6", "l7", "l8"]);
    expect(items.every((e) => e.dealer?.phone)).toBe(true);
  });

  it("shows an enquiry sent after signing up with OTP, and nobody else's", async () => {
    const token = await otpLogin("98765 43210");
    expect((await call<Page<Enquiry>>("GET", "/me/enquiries", undefined, token)).total).toBe(0);
    await call("POST", "/public/leads", { vehicleId: "v1", name: "New buyer", phone: "+919876543210" });
    const { items } = await call<Page<Enquiry>>("GET", "/me/enquiries", undefined, token);
    expect(items.map((e) => e.vehicle?.id)).toEqual(["v1"]);
  });

  it("lists the customer's call-back requests", async () => {
    const token = await login("+919000000300", "Customer123");
    const { items } = await call<Page<{ service: string; registration: string }>>("GET", "/me/service-requests", undefined, token);
    expect(items).toEqual([expect.objectContaining({ service: "INSURANCE_RENEWAL", registration: "TN38AB1234" })]);
  });
});

describe("admin management endpoints", () => {
  const ADMIN_GETS = ["/admin/vehicles", "/admin/leads", "/admin/inspections", "/admin/service-requests", "/admin/users"];

  it("are for admins only", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const customer = await login("+919000000300", "Customer123");
    for (const path of ADMIN_GETS) {
      expect(await status("GET", path, undefined, dealer)).toBe(403);
      expect(await status("GET", path, undefined, customer)).toBe(403);
    }
    expect(await status("POST", "/admin/dealers/d1/suspend", undefined, dealer)).toBe(403);
    expect(await status("POST", "/admin/service-requests/sr1/status", { status: "CLOSED" }, customer)).toBe(403);
  });

  it("never returns passwords in the user list", async () => {
    const admin = await login("+919999999999", "Admin123");
    const { items } = await call<Page<Record<string, unknown>>>("GET", "/admin/users?pageSize=100", undefined, admin);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((u) => "password" in u)).toBe(false);
  });

  it("suspending a dealer hides their cars from the site; re-activating keeps their plan", async () => {
    const admin = await login("+919999999999", "Admin123");
    const count = async () => (await call<Page<unknown>>("GET", "/public/vehicles?dealerId=d1&pageSize=100")).total;
    const before = await count();
    expect(before).toBeGreaterThan(0);
    await call("POST", "/admin/dealers/d1/suspend", undefined, admin);
    expect(await count()).toBe(0);
    await call("POST", "/admin/dealers/d1/approve", {}, admin);
    expect(await count()).toBe(before);
    const dealer = await login("+919000000100", "Dealer123");
    expect((await call<{ subscription: { plan: { name: string } } }>("GET", "/dealers/me/subscription", undefined, dealer)).subscription.plan.name).toBe("Growth");
  });

  it("updates a call-back request's status and rejects unknown statuses", async () => {
    const admin = await login("+919999999999", "Admin123");
    expect(await status("POST", "/admin/service-requests/sr1/status", { status: "NOPE" }, admin)).toBe(400);
    await call("POST", "/admin/service-requests/sr1/status", { status: "CONTACTED" }, admin);
    const { items } = await call<Page<{ id: string }>>("GET", "/admin/service-requests?status=CONTACTED", undefined, admin);
    expect(items.map((r) => r.id)).toContain("sr1");
  });
});

describe("dealer listing status", () => {
  it("lets a dealer mark their own live car booked, then sold, and nothing else", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    expect(await status("POST", "/vehicles/v1/status", { status: "PENDING_APPROVAL" }, dealer)).toBe(400);
    await call("POST", "/vehicles/v1/status", { status: "BOOKED" }, dealer);
    await call("POST", "/vehicles/v1/status", { status: "SOLD" }, dealer);
    expect(await status("POST", "/vehicles/v1/status", { status: "LIVE" }, dealer)).toBe(400);
  });

  it("cannot touch another dealer's car", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    expect(await status("POST", "/vehicles/v3/status", { status: "SOLD" }, dealer)).toBe(404);
  });
});

describe("add-car wizard API", () => {
  const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
  async function validCar(token: string) {
    const brands = await call<{ id: string; name: string }[]>("GET", "/masters/brands");
    const brand = brands.find((b) => b.name === "Maruti Suzuki")!;
    const model = (await call<{ id: string; name: string }[]>("GET", `/masters/models?brandId=${brand.id}`)).find((m) => m.name === "Swift")!;
    const variant = (await call<{ id: string }[]>("GET", `/masters/variants?modelId=${model.id}`, undefined, token))[0];
    const city = (await call<{ id: string }[]>("GET", "/masters/cities"))[0];
    return {
      brandId: brand.id, modelId: model.id, variantId: variant.id, year: 2020, registration: "tn 38 ab 1234", cityId: city.id,
      kmDriven: 40000, ownerCount: 1, colour: "White", insuranceValidUntil: "", expectedPrice: 550000, isNegotiable: true, emiAvailable: true,
      photos: [PHOTO], description: "",
    };
  }

  it("creates a pending listing that only shows up for the dealer and the approval queue", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const res = await call<{ id: string; status: string; slug: string }>("POST", "/vehicles", await validCar(dealer), dealer);
    expect(res.status).toBe("PENDING_APPROVAL");
    const mine = await call<Page<{ id: string }>>("GET", "/vehicles?pageSize=100", undefined, dealer);
    expect(mine.items.map((c) => c.id)).toContain(res.id);
    expect(await status("GET", `/public/vehicles/${res.slug}`)).toBe(404);

    const admin = await login("+919999999999", "Admin123");
    await call("POST", `/admin/vehicles/${res.id}/approve`, undefined, admin);
    const car = await call<Record<string, unknown>>("GET", `/public/vehicles/${res.slug}`);
    expect(car.rtoCode).toBe("TN38");
    expect("registration" in car).toBe(false); // the full number never reaches buyers
  });

  it("validates the make, model and variant together, and rejects a car with no photos", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const car = await validCar(dealer);
    expect(await status("POST", "/vehicles", { ...car, photos: [] }, dealer)).toBe(400);
    expect(await status("POST", "/vehicles", { ...car, photos: ["javascript:alert(1)"] }, dealer)).toBe(400);
    expect(await status("POST", "/vehicles", { ...car, variantId: "nope" }, dealer)).toBe(400);
    expect(await status("POST", "/vehicles", { ...car, year: new Date().getFullYear() + 1 }, dealer)).toBe(400);
  });

  it("refuses a second live listing for the same registration", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const car = await validCar(dealer);
    await call("POST", "/vehicles", car, dealer);
    expect(await status("POST", "/vehicles", { ...car, registration: "TN38AB1234" }, dealer)).toBe(409);
  });

  it("is for active dealers within their plan only", async () => {
    const admin = await login("+919999999999", "Admin123");
    const customer = await login("+919000000300", "Customer123");
    const dealer = await login("+919000000100", "Dealer123");
    const car = await validCar(dealer);
    expect(await status("POST", "/vehicles", car, customer)).toBe(403);
    expect(await status("POST", "/vehicles", car, admin)).toBe(403);
    await call("POST", "/admin/dealers/d1/suspend", undefined, admin);
    expect(await status("POST", "/vehicles", car, dealer)).toBe(403);
    await call("POST", "/admin/dealers/d1/approve", {}, admin);
    // Chennai Car Hub (d2) is on Starter (10 cars): fill it up, then one more is refused
    const d2 = await login("+919000000101", "Dealer123");
    const { listingsUsed, listingLimit } = await call<{ listingsUsed: number; listingLimit: number }>("GET", "/dealers/me/subscription", undefined, d2);
    for (let i = listingsUsed; i < listingLimit; i++) {
      await call("POST", "/vehicles", { ...car, registration: `TN09AA${1000 + i}` }, d2);
    }
    expect(await status("POST", "/vehicles", { ...car, registration: "TN09ZZ9999" }, d2)).toBe(403);
  });
});

describe("edit and resubmit", () => {
  type EditCar = { status: string; rejectionReason: string | null; editable: boolean; values: Record<string, unknown> & { photos: string[] } };
  const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
  const get = (id: string, token: string) => call<EditCar>("GET", `/vehicles/${id}`, undefined, token);

  it("resubmits a sent-back car to the approval queue, telling the admin why it was sent back", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const admin = await login("+919999999999", "Admin123");
    await call("POST", "/admin/vehicles/v1/reject", { reason: "Photos are blurry" }, admin);
    const car = await get("v1", dealer);
    expect(car).toMatchObject({ status: "REJECTED", rejectionReason: "Photos are blurry", editable: true });

    const res = await call<{ status: string; review: boolean }>("PUT", "/vehicles/v1", { ...car.values, registration: "TN38AB1111", photos: [PHOTO] }, dealer);
    expect(res).toMatchObject({ status: "PENDING_APPROVAL", review: true });
    const queue = await call<Page<{ id: string; previousRejection: string | null }>>("GET", "/admin/vehicles/approval-queue", undefined, admin);
    expect(queue.items.find((c) => c.id === "v1")?.previousRejection).toBe("Photos are blurry");
    expect((await get("v1", dealer)).rejectionReason).toBeNull();
  });

  it("keeps a live car live for a price change, and sends it back to review for anything else", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    // first edit records the registration number, which counts as a real change
    const first = await get("v2", dealer);
    await call("PUT", "/vehicles/v2", { ...first.values, registration: "TN38CD2222" }, dealer);
    const admin = await login("+919999999999", "Admin123");
    await call("POST", "/admin/vehicles/v2/approve", undefined, admin);

    const live = await get("v2", dealer);
    const priced = await call<{ status: string; review: boolean }>("PUT", "/vehicles/v2", { ...live.values, expectedPrice: 799000, description: "Price dropped" }, dealer);
    expect(priced).toMatchObject({ status: "LIVE", review: false });
    const km = await call<{ status: string; review: boolean }>("PUT", "/vehicles/v2", { ...live.values, kmDriven: 1000 }, dealer);
    expect(km).toMatchObject({ status: "PENDING_APPROVAL", review: true });
  });

  it("refuses sold cars, other dealers' cars, and photos that aren't new uploads or the car's own", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    const car = await get("v1", dealer);
    const otherCarPhoto = (await get("v2", dealer)).values.photos[0];
    expect(await status("PUT", "/vehicles/v1", { ...car.values, registration: "TN38AB1111", photos: [otherCarPhoto] }, dealer)).toBe(400);
    expect(await status("GET", "/vehicles/v3", undefined, dealer)).toBe(404); // Chennai Car Hub's
    expect(await status("PUT", "/vehicles/v3", { ...car.values }, dealer)).toBe(404);
    await call("POST", "/vehicles/v1/status", { status: "SOLD" }, dealer);
    expect((await get("v1", dealer)).editable).toBe(false);
    expect(await status("PUT", "/vehicles/v1", { ...car.values, registration: "TN38AB1111" }, dealer)).toBe(400);
  });
});
