/**
 * In-browser stand-in for the archived NestJS API. Handles every endpoint the frontend calls, with
 * demo data from ./data. Changes (leads, approvals, sign-ups) persist in localStorage so the demo
 * survives reloads; clear the "vs-demo-db" key (or call resetDemoData) to start over.
 */
import type { SessionUser } from "../types";
import * as seed from "./data";
import type { MockCar, MockDealer, MockJob, MockLead, MockUser } from "./data";
import { serviceRequestSchema, type ServiceRequest } from "../service-request";

export class MockHttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

interface ServiceLead extends ServiceRequest { id: string; status: "NEW"; createdAt: string }
interface Db { users: MockUser[]; dealers: MockDealer[]; cars: MockCar[]; leads: MockLead[]; jobs: MockJob[]; serviceRequests: ServiceLead[] }
const DB_KEY = "vs-demo-db-v2"; // bump when demo data shape changes (v2: car photos)
const SESSION_KEY = "vs-demo-session";
const DEMO_OTP = "123456";

let db: Db | null = null;
function store(): Db {
  if (db) return db;
  const fresh = (): Db => structuredClone({ users: seed.USERS, dealers: seed.DEALERS, cars: seed.CARS, leads: seed.LEADS, jobs: seed.JOBS, serviceRequests: [] });
  try {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(DB_KEY) : null;
    db = saved ? (JSON.parse(saved) as Db) : fresh();
    db.serviceRequests ??= []; // demo data saved before call-back requests existed
  } catch {
    db = fresh();
  }
  return db;
}
function save() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage full or unavailable: keep in memory */
  }
}
export function resetDemoData() {
  db = null;
  localStorage.removeItem(DB_KEY);
}

// ── session helpers ──
const tokenFor = (u: MockUser) => `demo.${u.id}`;
const normPhone = (p: string) => `+91${p.replace(/\D/g, "").slice(-10)}`;
function sessionUser(u: MockUser): SessionUser {
  return { id: u.id, name: u.name, phone: u.phone, email: u.email, role: u.role, permissions: [], totpEnabled: false };
}
function loginResult(u: MockUser) {
  localStorage.setItem(SESSION_KEY, u.id);
  return { mfaRequired: false, mfaSetupRequired: false, accessToken: tokenFor(u), user: sessionUser(u) };
}
function currentUser(token: string | null): MockUser {
  const id = token?.startsWith("demo.") ? token.slice(5) : null;
  const u = id ? store().users.find((x) => x.id === id) : undefined;
  if (!u) throw new MockHttpError(401, "Please log in again");
  return u;
}
function dealerOf(u: MockUser): MockDealer {
  const d = store().dealers.find((x) => x.id === u.dealerId);
  if (!d) throw new MockHttpError(403, "Dealer account required");
  return d;
}
function requireRole(u: MockUser, ...roles: string[]) {
  if (!roles.includes(u.role)) throw new MockHttpError(403, "You do not have access to this");
}

// ── public car helpers ──
const PUBLIC = ["LIVE", "BOOKED"];
function toCard(c: MockCar) {
  return {
    id: c.id, slug: c.slug, title: c.title, year: c.year, fuelType: c.fuelType, transmission: c.transmission, kmDriven: c.kmDriven, ownerCount: c.ownerCount,
    expectedPrice: c.expectedPrice, isNegotiable: c.isNegotiable, emiAvailable: c.emiAvailable, isFeatured: c.isFeatured, isCertified: c.isCertified, status: c.status,
    coverUrl: c.coverUrl, cutoutUrl: c.cutoutUrl, colour: c.colour, city: c.city, brand: c.brand, model: c.model, variant: c.variant, bodyType: c.bodyType,
    dealer: { id: c.dealer.id, businessName: c.dealer.businessName, slug: c.dealer.slug },
  };
}
function paginate<T>(items: T[], sp: URLSearchParams) {
  const page = Math.max(1, Number(sp.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20)));
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize };
}
function searchCars(sp: URLSearchParams) {
  const list = (k: string) => sp.get(k)?.split(",").filter(Boolean) ?? [];
  const num = (k: string) => (sp.get(k) ? Number(sp.get(k)) : undefined);
  const q = sp.get("q")?.toLowerCase().trim();
  const brands = list("brandIds"), fuels = list("fuelTypes"), trans = list("transmissions");
  const [minP, maxP, minYear, maxKm] = [num("minPrice"), num("maxPrice"), num("minYear"), num("maxKm")];
  const ids = sp.has("ids") ? list("ids") : null;
  let cars = store().cars.filter((c) =>
    PUBLIC.includes(c.status) &&
    (!ids || ids.includes(c.id)) &&
    c.id !== sp.get("excludeId") &&
    (!q || `${c.title} ${c.brand.name} ${c.model.name}`.toLowerCase().includes(q)) &&
    (!brands.length || brands.includes(c.brand.id)) &&
    (!sp.get("dealerId") || c.dealer.id === sp.get("dealerId")) &&
    (!sp.get("modelId") || c.model.id === sp.get("modelId")) &&
    (!sp.get("bodyTypeId") || c.bodyType?.id === sp.get("bodyTypeId")) &&
    (!sp.get("citySlug") || c.city?.slug === sp.get("citySlug")) &&
    (!fuels.length || fuels.includes(c.fuelType)) &&
    (!trans.length || trans.includes(c.transmission)) &&
    (minP === undefined || (c.expectedPrice ?? 0) >= minP) &&
    (maxP === undefined || (c.expectedPrice ?? 0) <= maxP) &&
    (minYear === undefined || c.year >= minYear) &&
    (maxKm === undefined || (c.kmDriven ?? 0) <= maxKm) &&
    (sp.get("featured") !== "true" || c.isFeatured) &&
    (sp.get("certified") !== "true" || c.isCertified),
  );
  const sorters: Record<string, (a: MockCar, b: MockCar) => number> = {
    price_asc: (a, b) => (a.expectedPrice ?? 0) - (b.expectedPrice ?? 0),
    price_desc: (a, b) => (b.expectedPrice ?? 0) - (a.expectedPrice ?? 0),
    km_asc: (a, b) => (a.kmDriven ?? 0) - (b.kmDriven ?? 0),
    year_desc: (a, b) => b.year - a.year,
    newest: (a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""),
  };
  cars = [...cars].sort(sorters[sp.get("sort") ?? "newest"] ?? sorters.newest);
  return paginate(cars.map(toCard), sp);
}

const today = () => new Date().toISOString().slice(0, 10);
const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

type Body = Record<string, unknown>;

/** Routes one request. `path` is the API path after /api/v1, including any query string. */
export async function mockRequest(method: string, path: string, body: Body | undefined, token: string | null): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 120 + Math.random() * 180)); // feel like a network
  const url = new URL(path, "http://demo");
  const p = url.pathname;
  const sp = url.searchParams;
  const s = store();
  const m = (re: RegExp) => p.match(re);
  let hit: RegExpMatchArray | null;

  // ── masters & public ──
  if (method === "GET") {
    if (p === "/masters/brands") return seed.BRANDS;
    if (p === "/masters/cities") return seed.CITIES;
    if (p === "/masters/body-types") return seed.BODY_TYPES;
    if (p === "/masters/models") return seed.MODELS.filter((x) => !sp.get("brandId") || x.brandId === sp.get("brandId")).map((x) => ({ id: x.id, name: x.name, slug: x.slug, brandId: x.brandId }));
    if (p === "/public/testimonials") return seed.TESTIMONIALS;
    if (p === "/public/vehicles") return searchCars(sp);
    if ((hit = m(/^\/public\/vehicles\/([^/]+)\/report$/))) throw new MockHttpError(404, "Inspection PDF reports are not available in the demo");
    if ((hit = m(/^\/public\/vehicles\/([^/]+)$/))) {
      const car = s.cars.find((c) => c.slug === hit![1] && PUBLIC.includes(c.status));
      if (!car) throw new MockHttpError(404, "Car not found");
      return car;
    }
    if (p === "/plans") return seed.PLANS;
  }

  if (method === "POST" && p === "/public/leads") {
    const car = s.cars.find((c) => c.id === body?.vehicleId);
    if (!car) throw new MockHttpError(404, "Car not found");
    const phone = normPhone(String(body?.phone ?? ""));
    const dup = s.leads.find((l) => l.vehicleId === car.id && l.phone === phone);
    if (!dup) {
      s.leads.unshift({ id: newId("l"), vehicleId: car.id, dealerId: car.dealerId, name: String(body?.name ?? "Customer"), phone, status: "NEW", source: String(body?.source ?? "WEBSITE_FORM"), message: (body?.message as string) ?? null, createdAt: new Date().toISOString() });
      save();
    }
    return { leadId: dup?.id ?? s.leads[0].id, duplicate: !!dup, dealerContact: { phone: car.dealer.contactPhone, whatsapp: car.dealer.whatsappPhone } };
  }

  // Landing-page call-back requests (PDI, IQ Certification, selling, loans, insurance), validated as the server would.
  if (method === "POST" && p === "/public/service-requests") {
    const parsed = serviceRequestSchema.safeParse(body ?? {});
    if (!parsed.success) throw new MockHttpError(400, parsed.error.issues[0]?.message ?? "Check the form and try again");
    const phone = normPhone(parsed.data.phone);
    const dup = s.serviceRequests.find((r) => r.service === parsed.data.service && r.phone === phone && r.status === "NEW");
    if (dup) return { requestId: dup.id, duplicate: true };
    const req: ServiceLead = { ...parsed.data, phone, id: newId("sr"), status: "NEW", createdAt: new Date().toISOString() };
    s.serviceRequests.unshift(req);
    save();
    return { requestId: req.id, duplicate: false };
  }

  // ── auth ──
  if (method === "POST" && p === "/auth/otp/request") return { ok: true, devCode: DEMO_OTP };
  if (method === "POST" && p === "/auth/otp/verify") {
    if (String(body?.code) !== DEMO_OTP) throw new MockHttpError(400, `Wrong OTP. In the demo the code is always ${DEMO_OTP}`);
    const phone = normPhone(String(body?.phone ?? ""));
    let u = s.users.find((x) => x.phone === phone);
    if (!u) {
      u = { id: newId("u"), name: "Customer", phone, email: null, role: "CUSTOMER" };
      s.users.push(u);
      save();
    }
    return loginResult(u);
  }
  if (method === "POST" && p === "/auth/login") {
    const id = String(body?.identifier ?? "").trim().toLowerCase();
    const u = s.users.find((x) => x.email?.toLowerCase() === id || (/\d{10}/.test(id.replace(/\D/g, "")) && x.phone === normPhone(id)));
    if (!u || !u.password || u.password !== body?.password) throw new MockHttpError(401, "Invalid credentials. Try one of the demo logins shown below.");
    return loginResult(u);
  }
  if (method === "POST" && p === "/auth/2fa/verify") throw new MockHttpError(400, "2FA is not used in the demo");
  if (method === "POST" && p === "/auth/refresh") {
    const id = localStorage.getItem(SESSION_KEY);
    const u = id ? s.users.find((x) => x.id === id) : undefined;
    if (!u) throw new MockHttpError(401, "No session");
    return { accessToken: tokenFor(u) };
  }
  if (method === "POST" && p === "/auth/logout") {
    localStorage.removeItem(SESSION_KEY);
    return { ok: true };
  }
  if (method === "POST" && p === "/dealers/register") {
    const phone = normPhone(String(body?.phone ?? ""));
    if (String(body?.otpCode) !== DEMO_OTP) throw new MockHttpError(400, `Wrong OTP. In the demo the code is always ${DEMO_OTP}`);
    if (s.users.some((x) => x.phone === phone)) throw new MockHttpError(409, "An account with this phone already exists");
    const userId = newId("u"), dealerId = newId("d");
    const u: MockUser = { id: userId, name: String(body?.name), phone, email: (body?.email as string) ?? null, role: "DEALER", password: String(body?.password), dealerId };
    s.users.push(u);
    s.dealers.push({ id: dealerId, businessName: String(body?.businessName), slug: String(body?.businessName).toLowerCase().replace(/[^a-z0-9]+/g, "-"), status: "PENDING_KYC", gstNumber: (body?.gstNumber as string) ?? null, cityId: String(body?.cityId), address: (body?.address as string) ?? "", contactPhone: phone, whatsappPhone: phone, userId, createdAt: new Date().toISOString(), planId: null });
    save();
    const { accessToken, user } = loginResult(u);
    return { session: { accessToken, user } };
  }

  // ── everything below needs a session ──
  const me = currentUser(token);

  if (method === "GET" && p === "/auth/me") {
    const d = me.dealerId ? s.dealers.find((x) => x.id === me.dealerId) : undefined;
    return { ...sessionUser(me), dealer: d ? { id: d.id, businessName: d.businessName, status: d.status } : null };
  }

  if (method === "GET" && p === "/reports/dashboard") {
    if (me.role === "DEALER") {
      const d = dealerOf(me);
      const cars = s.cars.filter((c) => c.dealerId === d.id);
      const leads = s.leads.filter((l) => l.dealerId === d.id);
      return { myCars: cars.length, live: cars.filter((c) => c.status === "LIVE").length, pending: cars.filter((c) => c.status === "PENDING_APPROVAL").length, sold: cars.filter((c) => c.status === "SOLD").length, leads: leads.length, newLeads: leads.filter((l) => l.status === "NEW").length, leadsToday: leads.filter((l) => l.createdAt.startsWith(today())).length };
    }
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    return {
      totalCars: s.cars.length, live: s.cars.filter((c) => c.status === "LIVE").length, pending: s.cars.filter((c) => c.status === "PENDING_APPROVAL").length,
      inspection: s.jobs.filter((j) => j.status !== "COMPLETED").length, sold: s.cars.filter((c) => c.status === "SOLD").length,
      leadsToday: s.leads.filter((l) => l.createdAt.startsWith(today())).length, slaBreached: 0,
      activeDealers: s.dealers.filter((d) => d.status === "ACTIVE").length, pendingDealers: s.dealers.filter((d) => d.status === "PENDING_KYC").length,
      openInspections: s.jobs.filter((j) => j.status !== "COMPLETED").length,
    };
  }

  // dealer
  if (method === "GET" && p === "/dealers/me/subscription") {
    const d = dealerOf(me);
    const plan = seed.PLANS.find((x) => x.id === d.planId);
    return { listingsUsed: s.cars.filter((c) => c.dealerId === d.id && c.status !== "SOLD").length, listingLimit: plan?.listingLimit ?? 0, subscription: plan ? { endsAt: "2027-12-31T00:00:00.000Z", plan: { name: plan.name } } : null };
  }
  if (method === "GET" && p === "/vehicles") {
    const d = dealerOf(me);
    const cars = s.cars.filter((c) => c.dealerId === d.id).map((c) => ({ id: c.id, title: c.title, slug: c.slug, status: c.status, expectedPrice: c.expectedPrice, rejectionReason: c.rejectionReason, city: c.city, _count: { leads: s.leads.filter((l) => l.vehicleId === c.id).length } }));
    return paginate(cars, sp);
  }
  if (method === "GET" && p === "/leads") {
    const d = dealerOf(me);
    const leads = s.leads.filter((l) => l.dealerId === d.id).map((l) => ({ id: l.id, name: l.name, phone: `${l.phone.slice(0, 5)}XXXXX${l.phone.slice(-2)}`, phoneMasked: true, status: l.status, source: l.source, createdAt: l.createdAt, slaBreachedAt: null, vehicle: { title: s.cars.find((c) => c.id === l.vehicleId)?.title ?? "" } }));
    return paginate(leads, sp);
  }
  if (method === "POST" && (hit = m(/^\/leads\/([^/]+)\/(status|reveal-phone)$/))) {
    const d = dealerOf(me);
    const lead = s.leads.find((l) => l.id === hit![1] && l.dealerId === d.id);
    if (!lead) throw new MockHttpError(404, "Lead not found");
    if (hit[2] === "reveal-phone") return { phone: lead.phone };
    lead.status = String(body?.status);
    if (body?.lostReason) lead.lostReason = String(body.lostReason);
    save();
    return { ok: true };
  }

  // admin
  if (method === "GET" && p === "/admin/dealers") {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    const rows = s.dealers.filter((d) => !sp.get("status") || d.status === sp.get("status")).map((d) => {
      const u = s.users.find((x) => x.id === d.userId)!;
      return { id: d.id, businessName: d.businessName, status: d.status, gstNumber: d.gstNumber, createdAt: d.createdAt, user: { name: u.name, phone: u.phone }, city: seed.CITIES.find((c) => c.id === d.cityId) ?? null };
    });
    return paginate(rows, sp);
  }
  if (method === "POST" && (hit = m(/^\/admin\/dealers\/([^/]+)\/(approve|reject)$/))) {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    const d = s.dealers.find((x) => x.id === hit![1]);
    if (!d) throw new MockHttpError(404, "Dealer not found");
    d.status = hit[2] === "approve" ? "ACTIVE" : "REJECTED";
    if (hit[2] === "approve") d.planId = (body?.planId as string) || "p1";
    save();
    return { ok: true };
  }
  if (method === "GET" && p === "/admin/vehicles/approval-queue") {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    return paginate(s.cars.filter((c) => c.status === "PENDING_APPROVAL").map((c) => ({ id: c.id, title: c.title, slug: c.slug, expectedPrice: c.expectedPrice, submittedAt: c.submittedAt, status: c.status, dealer: { businessName: c.dealer.businessName }, city: c.city })), sp);
  }
  if (method === "POST" && (hit = m(/^\/admin\/vehicles\/([^/]+)\/(approve|reject)$/))) {
    requireRole(me, "ADMIN", "SUPER_ADMIN");
    const c = s.cars.find((x) => x.id === hit![1]);
    if (!c) throw new MockHttpError(404, "Car not found");
    c.status = hit[2] === "approve" ? "LIVE" : "REJECTED";
    c.rejectionReason = hit[2] === "reject" ? String(body?.reason ?? "") : null;
    if (hit[2] === "approve") c.submittedAt = new Date().toISOString();
    save();
    return { ok: true };
  }

  // engineer
  if (method === "GET" && p === "/engineer/dashboard") {
    requireRole(me, "ENGINEER");
    return { today: s.jobs.filter((j) => j.scheduledAt?.startsWith(today())).length, pending: s.jobs.filter((j) => ["ASSIGNED", "ACCEPTED"].includes(j.status)).length, completed: s.jobs.filter((j) => j.status === "COMPLETED").length, rework: 0 };
  }
  if (method === "GET" && p === "/inspections") {
    requireRole(me, "ENGINEER");
    const rows = s.jobs.filter((j) => ["ASSIGNED", "ACCEPTED"].includes(j.status)).map((j) => ({
      id: j.id, code: j.code, type: j.type, status: j.status, scheduledAt: j.scheduledAt, address: j.address,
      vehicle: { title: s.cars.find((c) => c.id === j.vehicleId)?.title ?? "" }, dealer: { businessName: s.dealers.find((d) => d.id === j.dealerId)?.businessName ?? "" },
      city: seed.CITIES.find((c) => c.id === j.cityId) ?? null, lat: null, lng: null,
    }));
    return paginate(rows, sp);
  }
  if (method === "POST" && (hit = m(/^\/inspections\/([^/]+)\/(accept|decline)$/))) {
    requireRole(me, "ENGINEER");
    const j = s.jobs.find((x) => x.id === hit![1]);
    if (!j) throw new MockHttpError(404, "Job not found");
    j.status = hit[2] === "accept" ? "ACCEPTED" : "DECLINED";
    save();
    return { ok: true };
  }

  throw new MockHttpError(404, `Not available in the demo: ${method} ${p}`);
}
