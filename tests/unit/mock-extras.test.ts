// @vitest-environment jsdom
/** Demo endpoints for PDI booking, garage, saved searches and dealer stats: the access rules and limits the UI relies on. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MockHttpError, mockRequest, resetDemoData } from "@/lib/mock/api";

async function call<T = unknown>(method: string, path: string, body?: Record<string, unknown>, token: string | null = null): Promise<T> {
  const p = mockRequest(method, path, body, token).then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await vi.runAllTimersAsync();
  const r = await p;
  if (!r.ok) throw r.error;
  return r.value as T;
}
async function status(method: string, path: string, body?: Record<string, unknown>, token: string | null = null) {
  try {
    await call(method, path, body, token);
    return 200;
  } catch (e) {
    if (e instanceof MockHttpError) return e.status;
    throw e;
  }
}
const login = async (identifier: string, password: string) => (await call<{ accessToken: string }>("POST", "/auth/login", { identifier, password })).accessToken;

type Slot = { time: string; available: boolean };
type Booking = { id: string; status: string };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 1, 9, 0)); // 1 June 2026, 9 am local
  localStorage.clear();
  resetDemoData();
});

describe("PDI booking", () => {
  const DATE = "2026-06-04";
  const booking = (slotTime: string) => ({
    service: "PDI_USED", car: { brand: "Maruti Suzuki", model: "Swift", year: 2020, registration: "TN 09 AB 1234" },
    city: "chennai", pincode: "600040", locationType: "HOME", address: "12, First Street", slotDate: DATE, slotTime,
  });

  it("closes past days and keeps a day's slots stable", async () => {
    const past = await call<Slot[]>("GET", "/pdi/slots?date=2026-05-30&city=chennai");
    expect(past.every((s) => !s.available)).toBe(true);
    const a = await call<Slot[]>("GET", `/pdi/slots?date=${DATE}&city=chennai`);
    const b = await call<Slot[]>("GET", `/pdi/slots?date=${DATE}&city=chennai`);
    expect(a).toEqual(b);
  });

  it("books, pays (demo) and fills a slot after two bookings", async () => {
    const token = await login("+919000000300", "Customer123");
    const slot = (await call<Slot[]>("GET", `/pdi/slots?date=${DATE}&city=chennai`)).find((s) => s.available)!;
    const b1 = await call<Booking>("POST", "/me/bookings", booking(slot.time), token);
    expect(b1.status).toBe("BOOKED");
    await call<Booking>("POST", "/me/bookings", booking(slot.time), token);
    expect(await status("POST", "/me/bookings", booking(slot.time), token)).toBe(409);

    await call("POST", `/me/bookings/${b1.id}/pay`, undefined, token);
    expect(await status("POST", `/me/bookings/${b1.id}/pay`, undefined, token)).toBe(409);
    expect((await call<Booking[]>("GET", "/me/bookings", undefined, token)).find((b) => b.id === b1.id)?.status).toBe("PAID");
  });

  it("is for customers; only admins see every booking", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    expect(await status("GET", "/me/bookings")).toBe(401);
    expect(await status("POST", "/me/bookings", booking("10:00"), dealer)).toBe(403);
    expect(await status("GET", "/admin/bookings", undefined, dealer)).toBe(403);
    expect(await status("GET", "/admin/bookings", undefined, await login("+919999999999", "Admin123"))).toBe(200);
  });
});

describe("saved searches", () => {
  it("normalises the query and refuses duplicates", async () => {
    const token = await login("+919000000300", "Customer123");
    await call("POST", "/me/searches", { label: "Diesel", query: "fuelTypes=DIESEL&page=2&sort=newest", seenIds: [] }, token);
    const dup = await call<{ duplicate?: boolean }>("POST", "/me/searches", { label: "Diesel", query: "sort=newest&fuelTypes=DIESEL", seenIds: [] }, token);
    expect(dup.duplicate).toBe(true);
    expect(await call<unknown[]>("GET", "/me/searches", undefined, token)).toHaveLength(1);
  });
});

describe("dealer stats and featured requests", () => {
  it("counts views, takes one request per car, and an admin approval features it", async () => {
    const dealer = await login("+919000000100", "Dealer123");
    type Row = { id: string; status: string; isFeatured: boolean; views: number };
    const car = (await call<Row[]>("GET", "/dealers/me/performance", undefined, dealer)).find((r) => r.status === "LIVE" && !r.isFeatured)!;
    expect(car).toBeDefined();

    await call("POST", `/public/vehicles/${car.id}/view`);
    expect((await call<Row[]>("GET", "/dealers/me/performance", undefined, dealer)).find((r) => r.id === car.id)?.views).toBe(car.views + 1);

    await call("POST", `/vehicles/${car.id}/feature-request`, undefined, dealer);
    expect(await status("POST", `/vehicles/${car.id}/feature-request`, undefined, dealer)).toBe(409);

    const admin = await login("+919999999999", "Admin123");
    const [req] = await call<{ id: string; carId: string }[]>("GET", "/admin/feature-requests", undefined, admin);
    expect(req.carId).toBe(car.id);
    await call("POST", `/admin/feature-requests/${req.id}/approve`, undefined, admin);
    expect((await call<Row[]>("GET", "/dealers/me/performance", undefined, dealer)).find((r) => r.id === car.id)?.isFeatured).toBe(true);
  });

  it("won't let a dealer ask for another dealer's car", async () => {
    const other = await login("+919000000101", "Dealer123");
    const dealer = await login("+919000000100", "Dealer123");
    const mine = (await call<{ id: string; status: string }[]>("GET", "/dealers/me/performance", undefined, dealer)).find((r) => r.status === "LIVE")!;
    expect(await status("POST", `/vehicles/${mine.id}/feature-request`, undefined, other)).toBe(404);
  });
});
