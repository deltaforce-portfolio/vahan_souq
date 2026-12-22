/**
 * Demo endpoints for the newer features: PDI bookings, "My garage", saved searches, car view counts,
 * dealer listing performance and "feature my car" requests.
 *
 * Kept apart from ./api.ts on purpose: it has its own localStorage key (EXTRAS_KEY), so the main demo
 * database's shape and key don't change. api.ts calls extrasPublic() before sign-in checks and
 * extrasRequest() after, and treats NOT_MINE as "not one of these routes, keep looking".
 */
import { MockHttpError } from "./errors";
import type { MockCar, MockDealer, MockLead, MockUser } from "./data";

export const NOT_MINE = Symbol("not-mine");
export const EXTRAS_KEY = "vs-demo-extras-v1";

export const BOOKING_STEPS = ["BOOKED", "PAID", "ASSIGNED", "ON_SITE", "QC", "RELEASED"] as const;
export type BookingStatus = (typeof BOOKING_STEPS)[number] | "CANCELLED";

export interface Booking {
  id: string;
  userId: string;
  name: string;
  phone: string;
  service: "PDI_NEW" | "PDI_USED";
  car: { brand: string; model: string; year: number; registration: string };
  city: string;
  pincode: string;
  locationType: "SHOWROOM" | "DEALER" | "HOME" | "OTHER";
  address: string;
  slotDate: string; // YYYY-MM-DD
  slotTime: string; // HH:MM
  status: BookingStatus;
  history: { status: BookingStatus; at: string }[];
  createdAt: string;
}
export interface GarageCar {
  id: string;
  userId: string;
  brand: string;
  model: string;
  year: number;
  registration: string;
  insuranceUntil: string | null;
  pucUntil: string | null;
  serviceDue: string | null;
  createdAt: string;
}
export interface SavedSearch { id: string; userId: string; label: string; query: string; seenIds: string[]; createdAt: string }
export interface FeatureRequest { id: string; carId: string; dealerId: string; status: "PENDING" | "APPROVED" | "REJECTED"; createdAt: string }

interface Extras { bookings: Booking[]; garage: GarageCar[]; searches: SavedSearch[]; views: Record<string, number>; featureRequests: FeatureRequest[] }

/** The parts of the main demo database these routes read (and, for featured cars, change). */
export interface MainDb { users: MockUser[]; dealers: MockDealer[]; cars: MockCar[]; leads: MockLead[] }

let ex: Extras | null = null;
function store(): Extras {
  if (ex) return ex;
  const fresh = (): Extras => ({ bookings: [], garage: [], searches: [], views: {}, featureRequests: [] });
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(EXTRAS_KEY) : null;
    ex = raw ? { ...fresh(), ...(JSON.parse(raw) as Partial<Extras>) } : fresh();
  } catch {
    ex = fresh();
  }
  return ex;
}
function save() {
  try {
    localStorage.setItem(EXTRAS_KEY, JSON.stringify(ex));
  } catch {
    /* storage full or blocked: the change lives in memory for this visit */
  }
}
export function resetExtras() {
  ex = null;
  if (typeof localStorage !== "undefined") localStorage.removeItem(EXTRAS_KEY);
}

const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const now = () => new Date().toISOString();
const str = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const dateOrNull = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
function requireRole(u: MockUser, ...roles: string[]) {
  if (!roles.includes(u.role)) throw new MockHttpError(403, "You do not have access to this");
}

/* ───────────────────────── PDI slots ───────────────────────── */

export const SLOT_TIMES = ["09:00", "11:00", "13:00", "15:00", "17:00"];
/** Local calendar date as YYYY-MM-DD. */
export const localDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Slots for one day in one city. Past times today are closed; a few are shown as booked so the picker looks real. */
export function slotsFor(date: string, city: string, at = new Date()) {
  const today = localDate(at);
  return SLOT_TIMES.map((time) => {
    const past = date < today || (date === today && Number(time.slice(0, 2)) <= at.getHours() + 1);
    const taken = store().bookings.filter((b) => b.slotDate === date && b.slotTime === time && b.city === city && b.status !== "CANCELLED").length >= 2;
    // deterministic "already booked" pattern, so the same day always looks the same
    const busy = [...`${date}${time}${city}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 5 === 0;
    return { time, available: !past && !taken && !busy };
  });
}

/* ───────────────────────── public routes ───────────────────────── */

export function extrasPublic(method: string, p: string, sp: URLSearchParams, main: MainDb): unknown {
  if (method === "GET" && p === "/pdi/slots") {
    const date = dateOrNull(sp.get("date"));
    if (!date) throw new MockHttpError(400, "Pick a date");
    return slotsFor(date, str(sp.get("city"), 60));
  }
  const view = p.match(/^\/public\/vehicles\/([^/]+)\/view$/);
  if (method === "POST" && view) {
    const car = main.cars.find((c) => c.id === view[1]);
    if (!car) throw new MockHttpError(404, "Car not found");
    const s = store();
    s.views[car.id] = (s.views[car.id] ?? 0) + 1;
    save();
    return { ok: true };
  }
  return NOT_MINE;
}

/* ───────────────────────── signed-in routes ───────────────────────── */

const LOCATION_TYPES = ["SHOWROOM", "DEALER", "HOME", "OTHER"] as const;

export function extrasRequest(method: string, p: string, sp: URLSearchParams, body: Record<string, unknown> | undefined, me: MockUser, main: MainDb, saveMain: () => void): unknown {
  const s = store();
  const m = (re: RegExp) => p.match(re);
  let hit: RegExpMatchArray | null;

  // ── PDI bookings: customers book and follow; admins move them along ──
  if (method === "GET" && p === "/me/bookings") {
    requireRole(me, "CUSTOMER");
    return s.bookings.filter((b) => b.userId === me.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (method === "POST" && p === "/me/bookings") {
    requireRole(me, "CUSTOMER");
    const service = body?.service === "PDI_NEW" ? "PDI_NEW" : body?.service === "PDI_USED" ? "PDI_USED" : null;
    if (!service) throw new MockHttpError(400, "Choose a new or used car PDI");
    const car = (body?.car ?? {}) as Record<string, unknown>;
    const year = Number(car.year);
    const brand = str(car.brand, 60), model = str(car.model, 60);
    if (!brand || !model) throw new MockHttpError(400, "Tell us the make and model");
    if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear() + 1) throw new MockHttpError(400, "Choose the year");
    const city = str(body?.city, 60);
    const pincode = str(body?.pincode, 6);
    if (!city) throw new MockHttpError(400, "Choose a city");
    if (!/^[1-9]\d{5}$/.test(pincode)) throw new MockHttpError(400, "Enter a 6-digit pincode");
    const locationType = LOCATION_TYPES.find((t) => t === body?.locationType);
    if (!locationType) throw new MockHttpError(400, "Tell us where the car is");
    const address = str(body?.address, 300);
    if (address.length < 5) throw new MockHttpError(400, "Add the address or showroom name");
    const slotDate = dateOrNull(body?.slotDate);
    const slotTime = str(body?.slotTime, 5);
    if (!slotDate || !slotsFor(slotDate, city).some((x) => x.time === slotTime && x.available)) throw new MockHttpError(409, "That slot was just taken. Pick another one.");
    const b: Booking = {
      id: newId("bk"), userId: me.id, name: me.name, phone: me.phone, service,
      car: { brand, model, year, registration: str(car.registration, 14).toUpperCase().replace(/[\s-]/g, "") },
      city, pincode, locationType, address, slotDate, slotTime, status: "BOOKED", history: [{ status: "BOOKED", at: now() }], createdAt: now(),
    };
    s.bookings.unshift(b);
    save();
    return b;
  }
  if (method === "POST" && (hit = m(/^\/me\/bookings\/([^/]+)\/(pay|cancel)$/))) {
    requireRole(me, "CUSTOMER");
    const b = s.bookings.find((x) => x.id === hit![1] && x.userId === me.id);
    if (!b) throw new MockHttpError(404, "Booking not found");
    if (hit[2] === "pay") {
      if (b.status !== "BOOKED") throw new MockHttpError(409, "This booking is already paid");
      move(b, "PAID");
    } else {
      if (!["BOOKED", "PAID"].includes(b.status)) throw new MockHttpError(409, "An engineer is already assigned. Call us to cancel.");
      move(b, "CANCELLED");
    }
    save();
    return b;
  }
  if (method === "GET" && p === "/admin/bookings") {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    return [...s.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  if (method === "POST" && (hit = m(/^\/admin\/bookings\/([^/]+)\/status$/))) {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    const b = s.bookings.find((x) => x.id === hit![1]);
    if (!b) throw new MockHttpError(404, "Booking not found");
    const next = body?.status as BookingStatus;
    if (![...BOOKING_STEPS, "CANCELLED"].includes(next)) throw new MockHttpError(400, "Unknown status");
    move(b, next);
    save();
    return b;
  }

  // ── My garage: cars the customer owns, with renewal dates ──
  if (method === "GET" && p === "/me/garage") {
    requireRole(me, "CUSTOMER");
    return s.garage.filter((g) => g.userId === me.id);
  }
  if (method === "POST" && p === "/me/garage") {
    requireRole(me, "CUSTOMER");
    const brand = str(body?.brand, 60), model = str(body?.model, 60), year = Number(body?.year);
    if (!brand || !model) throw new MockHttpError(400, "Tell us the make and model");
    if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear() + 1) throw new MockHttpError(400, "Choose the year");
    const fields = {
      brand, model, year,
      registration: str(body?.registration, 14).toUpperCase().replace(/[\s-]/g, ""),
      insuranceUntil: dateOrNull(body?.insuranceUntil), pucUntil: dateOrNull(body?.pucUntil), serviceDue: dateOrNull(body?.serviceDue),
    };
    const existing = body?.id ? s.garage.find((g) => g.id === body.id && g.userId === me.id) : undefined;
    if (body?.id && !existing) throw new MockHttpError(404, "Car not found in your garage");
    if (existing) Object.assign(existing, fields);
    else {
      if (s.garage.filter((g) => g.userId === me.id).length >= 10) throw new MockHttpError(400, "Your garage holds up to 10 cars");
      s.garage.push({ id: newId("g"), userId: me.id, createdAt: now(), ...fields });
    }
    save();
    return existing ?? s.garage[s.garage.length - 1];
  }
  if (method === "POST" && (hit = m(/^\/me\/garage\/([^/]+)\/delete$/))) {
    requireRole(me, "CUSTOMER");
    s.garage = s.garage.filter((g) => !(g.id === hit![1] && g.userId === me.id));
    save();
    return { ok: true };
  }

  // ── Saved searches ──
  if (method === "GET" && p === "/me/searches") {
    requireRole(me, "CUSTOMER");
    return s.searches.filter((x) => x.userId === me.id);
  }
  if (method === "POST" && p === "/me/searches") {
    requireRole(me, "CUSTOMER");
    const query = str(body?.query, 500).replace(/^\?/, "");
    const label = str(body?.label, 80) || "My search";
    const params = new URLSearchParams(query);
    params.delete("page");
    params.sort();
    const q = params.toString();
    const mine = s.searches.filter((x) => x.userId === me.id);
    const dup = mine.find((x) => x.query === q);
    if (dup) return { ...dup, duplicate: true };
    if (mine.length >= 20) throw new MockHttpError(400, "You can save up to 20 searches. Delete one first.");
    const seenIds = Array.isArray(body?.seenIds) ? (body.seenIds as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 500) : [];
    const created: SavedSearch = { id: newId("ss"), userId: me.id, label, query: q, seenIds, createdAt: now() };
    s.searches.unshift(created);
    save();
    return created;
  }
  if (method === "POST" && (hit = m(/^\/me\/searches\/([^/]+)\/(seen|delete)$/))) {
    requireRole(me, "CUSTOMER");
    const x = s.searches.find((y) => y.id === hit![1] && y.userId === me.id);
    if (!x) throw new MockHttpError(404, "Saved search not found");
    if (hit[2] === "delete") s.searches = s.searches.filter((y) => y !== x);
    else x.seenIds = [...new Set([...x.seenIds, ...((body?.ids as string[] | undefined) ?? []).filter((i) => typeof i === "string")])].slice(-500);
    save();
    return { ok: true };
  }

  // ── Dealer: how each listing is doing, and featured requests ──
  if (method === "GET" && p === "/dealers/me/performance") {
    requireRole(me, "DEALER");
    const dealerId = me.dealerId;
    return main.cars
      .filter((c) => c.dealerId === dealerId && c.status !== "SOLD" && c.status !== "REJECTED")
      .map((c) => {
        const leads = main.leads.filter((l) => l.vehicleId === c.id);
        const req = s.featureRequests.filter((r) => r.carId === c.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        return {
          id: c.id, title: c.title, slug: c.slug, status: c.status, city: c.city, isFeatured: c.isFeatured,
          views: s.views[c.id] ?? 0, leads: leads.length, newLeads: leads.filter((l) => l.status === "NEW").length,
          lastLeadAt: leads.map((l) => l.createdAt).sort().at(-1) ?? null,
          featureRequest: req ? { status: req.status, createdAt: req.createdAt } : null,
        };
      });
  }
  if (method === "POST" && (hit = m(/^\/vehicles\/([^/]+)\/feature-request$/))) {
    requireRole(me, "DEALER");
    const car = main.cars.find((c) => c.id === hit![1] && c.dealerId === me.dealerId);
    if (!car) throw new MockHttpError(404, "Car not found");
    if (car.status !== "LIVE") throw new MockHttpError(400, "Only live cars can be featured");
    if (car.isFeatured) throw new MockHttpError(409, "This car is already featured");
    if (s.featureRequests.some((r) => r.carId === car.id && r.status === "PENDING")) throw new MockHttpError(409, "You've already asked for this car");
    s.featureRequests.unshift({ id: newId("fr"), carId: car.id, dealerId: car.dealerId, status: "PENDING", createdAt: now() });
    save();
    return { ok: true };
  }
  if (method === "GET" && p === "/admin/feature-requests") {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    return s.featureRequests
      .filter((r) => r.status === "PENDING")
      .map((r) => {
        const car = main.cars.find((c) => c.id === r.carId);
        const dealer = main.dealers.find((d) => d.id === r.dealerId);
        return { ...r, car: car ? { title: car.title, slug: car.slug, city: car.city, expectedPrice: car.expectedPrice } : null, dealer: dealer ? { businessName: dealer.businessName } : null };
      });
  }
  if (method === "POST" && (hit = m(/^\/admin\/feature-requests\/([^/]+)\/(approve|reject)$/))) {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    const r = s.featureRequests.find((x) => x.id === hit![1]);
    if (!r) throw new MockHttpError(404, "Request not found");
    if (r.status !== "PENDING") throw new MockHttpError(409, "Already decided");
    r.status = hit[2] === "approve" ? "APPROVED" : "REJECTED";
    if (r.status === "APPROVED") {
      const car = main.cars.find((c) => c.id === r.carId);
      if (car) {
        car.isFeatured = true;
        saveMain();
      }
    }
    save();
    return { ok: true };
  }

  return NOT_MINE;
}

function move(b: Booking, status: BookingStatus) {
  b.status = status;
  b.history.push({ status, at: now() });
}
