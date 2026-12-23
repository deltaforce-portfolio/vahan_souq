/**
 * Static demo data for the frontend-only build (the NestJS backend is archived in /_archive/backend).
 * Mirrors the backend's prisma/seed.ts + seed-demo.ts so shapes and values match the real API.
 * Safe to import on the server and in the browser: no runtime-dependent values (no Date.now()).
 */
import type { BodyType, Brand, CarDetail, City, Model, Role, Testimonial } from "../types";
import { asset } from "@/lib/utils/asset";
import type { ServiceRequest } from "../schemas/service-request";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ── Masters ──────────────────────────────────────────────────────────────
export const BODY_TYPES: BodyType[] = ["Hatchback", "Sedan", "SUV", "MUV", "Compact SUV", "Pickup"].map((name, i) => ({ id: `bt${i + 1}`, name, slug: slug(name) }));
const bt = (name: string) => BODY_TYPES.find((b) => b.name === name)!;

type Fuel = "PETROL" | "DIESEL" | "CNG" | "ELECTRIC" | "HYBRID";
type Trans = "MANUAL" | "AUTOMATIC" | "AMT" | "CVT" | "DCT";
const CATALOGUE: Record<string, [string, string, [string, Fuel, Trans][]][]> = {
  "Maruti Suzuki": [
    ["Swift", "Hatchback", [["LXi", "PETROL", "MANUAL"], ["VXi", "PETROL", "MANUAL"], ["ZXi AMT", "PETROL", "AMT"]]],
    ["Baleno", "Hatchback", [["Delta", "PETROL", "MANUAL"], ["Alpha CVT", "PETROL", "CVT"]]],
    ["Ertiga", "MUV", [["VXi CNG", "CNG", "MANUAL"], ["ZXi AT", "PETROL", "AUTOMATIC"]]],
    ["Brezza", "Compact SUV", [["ZXi", "PETROL", "MANUAL"]]],
  ],
  Hyundai: [
    ["i20", "Hatchback", [["Sportz", "PETROL", "MANUAL"], ["Asta DCT", "PETROL", "DCT"]]],
    ["Creta", "SUV", [["SX Diesel", "DIESEL", "MANUAL"], ["SX(O) AT", "PETROL", "AUTOMATIC"]]],
    ["Verna", "Sedan", [["SX Turbo DCT", "PETROL", "DCT"]]],
  ],
  "Tata Motors": [
    ["Nexon", "Compact SUV", [["XZ+", "PETROL", "MANUAL"], ["EV Max", "ELECTRIC", "AUTOMATIC"]]],
    ["Punch", "Compact SUV", [["Creative AMT", "PETROL", "AMT"]]],
  ],
  Mahindra: [
    ["XUV700", "SUV", [["AX5", "DIESEL", "MANUAL"], ["AX7 AT", "DIESEL", "AUTOMATIC"]]],
    ["Thar", "SUV", [["LX 4WD", "DIESEL", "MANUAL"]]],
  ],
  Honda: [["City", "Sedan", [["V", "PETROL", "MANUAL"], ["ZX CVT", "PETROL", "CVT"], ["e:HEV", "HYBRID", "AUTOMATIC"]]]],
  Toyota: [
    ["Innova Crysta", "MUV", [["GX", "DIESEL", "MANUAL"], ["ZX AT", "DIESEL", "AUTOMATIC"]]],
    ["Glanza", "Hatchback", [["G", "PETROL", "MANUAL"]]],
  ],
  Kia: [["Seltos", "SUV", [["HTX IVT", "PETROL", "CVT"]]]],
};

export const BRANDS: Brand[] = [];
export const MODELS: (Model & { bodyTypeId: string })[] = [];
export const VARIANTS: { id: string; name: string; modelId: string; fuelType: Fuel; transmission: Trans }[] = [];
Object.entries(CATALOGUE).forEach(([brandName, models], bi) => {
  const brand = { id: `b${bi + 1}`, name: brandName, slug: slug(brandName) };
  BRANDS.push(brand);
  models.forEach(([modelName, body, variants], mi) => {
    const model = { id: `${brand.id}m${mi + 1}`, name: modelName, slug: slug(modelName), brandId: brand.id, bodyTypeId: bt(body).id };
    MODELS.push(model);
    variants.forEach(([name, fuelType, transmission], vi) => VARIANTS.push({ id: `${model.id}v${vi + 1}`, name, modelId: model.id, fuelType, transmission }));
  });
});

export const CITIES: City[] = (
  [["Coimbatore", "Tamil Nadu"], ["Chennai", "Tamil Nadu"], ["Bengaluru", "Karnataka"], ["Hyderabad", "Telangana"], ["Mumbai", "Maharashtra"], ["Delhi", "Delhi"]] as const
).map(([name, state], i) => ({ id: `c${i + 1}`, name, state, slug: slug(name) }));
const city = (s: string) => CITIES.find((c) => c.slug === s)!;

export const PLANS = [
  { id: "p1", name: "Starter", listingLimit: 10 },
  { id: "p2", name: "Growth", listingLimit: 50 },
  { id: "p3", name: "Pro", listingLimit: 200 },
];

// ── Users & dealers ──────────────────────────────────────────────────────
export interface MockUser { id: string; name: string; phone: string; email: string | null; role: Role; password?: string; dealerId?: string }
export interface MockDealer {
  id: string; businessName: string; slug: string; status: "ACTIVE" | "PENDING_KYC" | "REJECTED" | "SUSPENDED"; gstNumber: string | null;
  cityId: string; address: string; contactPhone: string; whatsappPhone: string; userId: string; createdAt: string; planId: string | null;
}

/** Demo logins (shown on the login page). Staff sign in with email + password + SMS code; customers with a mobile OTP. */
export const DEMO_LOGINS = [
  { role: "Admin", kind: "staff", email: "admin@vahansouq.test", password: "Admin123" },
  { role: "Dealer", kind: "staff", email: "demo-dealer@example.test", password: "Dealer123" },
  { role: "Engineer", kind: "staff", email: "engineer@vahansouq.test", password: "Engineer123" },
  { role: "Customer", kind: "customer", phone: "9000000300" },
] as const;

export const USERS: MockUser[] = [
  { id: "u-admin", name: "Super Admin", phone: "+919999999999", email: "admin@vahansouq.test", role: "SUPER_ADMIN", password: "Admin123" },
  { id: "u-dealer", name: "Demo Dealer", phone: "+919000000100", email: "demo-dealer@example.test", role: "DEALER", password: "Dealer123", dealerId: "d1" },
  { id: "u-eng", name: "Ravi Engineer", phone: "+919000000200", email: "engineer@vahansouq.test", role: "ENGINEER", password: "Engineer123" },
  { id: "u-cust", name: "Priya S.", phone: "+919000000300", email: "customer@vahansouq.test", role: "CUSTOMER" },
  { id: "u-d2", name: "Karthik M.", phone: "+919000000101", email: "dealer2@example.test", role: "DEALER", password: "Dealer123", dealerId: "d2" },
  { id: "u-d3", name: "Sneha P.", phone: "+919000000102", email: "dealer3@example.test", role: "DEALER", password: "Dealer123", dealerId: "d3" },
  { id: "u-d4", name: "Imran S.", phone: "+919000000103", email: "dealer4@example.test", role: "DEALER", password: "Dealer123", dealerId: "d4" },
];

export const DEALERS: MockDealer[] = [
  { id: "d1", businessName: "Kovai Premium Cars", slug: "kovai-premium-cars", status: "ACTIVE", gstNumber: "33ABCDE1234F1Z5", cityId: "c1", address: "112 Avinashi Road, Peelamedu", contactPhone: "+919000000100", whatsappPhone: "+919000000100", userId: "u-dealer", createdAt: "2026-01-10T09:00:00.000Z", planId: "p2" },
  { id: "d2", businessName: "Chennai Car Hub", slug: "chennai-car-hub", status: "ACTIVE", gstNumber: null, cityId: "c2", address: "45 OMR, Thoraipakkam", contactPhone: "+919000000101", whatsappPhone: "+919000000101", userId: "u-d2", createdAt: "2026-03-02T09:00:00.000Z", planId: "p1" },
  { id: "d3", businessName: "Namma Motors", slug: "namma-motors", status: "PENDING_KYC", gstNumber: "29ABCDE1234F1Z5", cityId: "c3", address: "9 Outer Ring Road, Marathahalli", contactPhone: "+919000000102", whatsappPhone: "+919000000102", userId: "u-d3", createdAt: "2026-12-15T09:00:00.000Z", planId: null },
  { id: "d4", businessName: "Deccan Auto World", slug: "deccan-auto-world", status: "PENDING_KYC", gstNumber: null, cityId: "c4", address: "Road No. 12, Banjara Hills", contactPhone: "+919000000103", whatsappPhone: "+919000000103", userId: "u-d4", createdAt: "2026-12-18T09:00:00.000Z", planId: null },
];

// ── Vehicles ─────────────────────────────────────────────────────────────
/**
 * `registration` is set on cars added or edited through the wizard; it is internal and never sent to buyers.
 * `previousRejection` is the reason a resubmitted car was sent back last time, shown to admins in the queue.
 */
export type MockCar = CarDetail & { dealerId: string; submittedAt: string | null; rejectionReason: string | null; registration?: string; previousRejection?: string | null };

type Seed = { model: string; variant: string; year: number; km: number; owners: number; price: number; city: string; colour: string; dealer?: string; featured?: boolean; certified?: boolean; status?: string; rating?: number };
const SEEDS: Seed[] = [
  { model: "Swift", variant: "VXi", year: 2021, km: 32000, owners: 1, price: 585000, city: "coimbatore", colour: "Solid Fire Red", featured: true, certified: true, rating: 4.5 },
  { model: "Baleno", variant: "Alpha CVT", year: 2022, km: 18500, owners: 1, price: 815000, city: "coimbatore", colour: "Nexa Blue", certified: true, rating: 4.6 },
  { model: "Creta", variant: "SX Diesel", year: 2020, km: 54000, owners: 1, price: 1245000, city: "chennai", colour: "Titan Grey", featured: true, dealer: "d2" },
  { model: "i20", variant: "Asta DCT", year: 2023, km: 9800, owners: 1, price: 925000, city: "bengaluru", colour: "Polar White", certified: true, rating: 4.8 },
  { model: "Nexon", variant: "XZ+", year: 2021, km: 41000, owners: 2, price: 765000, city: "coimbatore", colour: "Royal Blue" },
  { model: "XUV700", variant: "AX7 AT", year: 2022, km: 36000, owners: 1, price: 2150000, city: "hyderabad", colour: "Electric Blue", featured: true, certified: true, rating: 4.7 },
  { model: "City", variant: "ZX CVT", year: 2022, km: 22000, owners: 1, price: 1325000, city: "chennai", colour: "Platinum White Pearl", dealer: "d2", featured: true },
  { model: "Innova Crysta", variant: "ZX AT", year: 2019, km: 88000, owners: 2, price: 1795000, city: "coimbatore", colour: "Silver Metallic", certified: true, rating: 4.2 },
  { model: "Ertiga", variant: "VXi CNG", year: 2022, km: 47000, owners: 1, price: 945000, city: "bengaluru", colour: "Pearl Arctic White" },
  { model: "Nexon", variant: "EV Max", year: 2023, km: 15000, owners: 1, price: 1450000, city: "mumbai", colour: "Intensi-Teal", dealer: "d2", certified: true, featured: true, rating: 4.6 },
  { model: "Seltos", variant: "HTX IVT", year: 2021, km: 39000, owners: 1, price: 1385000, city: "delhi", colour: "Intense Red", dealer: "d2" },
  { model: "Thar", variant: "LX 4WD", year: 2022, km: 28000, owners: 1, price: 1525000, city: "hyderabad", colour: "Red Rage", featured: true, status: "BOOKED" },
  { model: "Punch", variant: "Creative AMT", year: 2023, km: 12000, owners: 1, price: 735000, city: "chennai", colour: "Tornado Blue", dealer: "d2", certified: true, rating: 4.4 },
  { model: "Glanza", variant: "G", year: 2020, km: 46000, owners: 1, price: 595000, city: "bengaluru", colour: "Sportin Red" },
  { model: "Verna", variant: "SX Turbo DCT", year: 2023, km: 11000, owners: 1, price: 1475000, city: "mumbai", colour: "Polar White", certified: true, rating: 4.7 },
  { model: "Swift", variant: "LXi", year: 2018, km: 72000, owners: 2, price: 385000, city: "delhi", colour: "Solid Fire Red", dealer: "d2" },
  { model: "Brezza", variant: "ZXi", year: 2022, km: 26000, owners: 1, price: 985000, city: "coimbatore", colour: "Sizzling Red", certified: true, rating: 4.5 },
  { model: "City", variant: "e:HEV", year: 2023, km: 8000, owners: 1, price: 1795000, city: "bengaluru", colour: "Platinum White Pearl", featured: true },
  // Submitted by dealers, waiting for admin approval (not public)
  { model: "Creta", variant: "SX(O) AT", year: 2023, km: 14000, owners: 1, price: 1695000, city: "coimbatore", colour: "Titan Grey", status: "PENDING_APPROVAL" },
  { model: "Ertiga", variant: "ZXi AT", year: 2021, km: 52000, owners: 1, price: 1025000, city: "chennai", colour: "Pearl Arctic White", dealer: "d2", status: "PENDING_APPROVAL" },
];

/** Photo per model (files in /public/cars, credits in src/lib/photo-credits.ts). */
function photoKey(model: string, variant: string) {
  if (model === "Nexon" && variant.includes("EV")) return "nexon-ev";
  return slug(model);
}

const SECTIONS = [
  ["ENGINE", "Engine & Transmission", 10],
  ["EXTERIOR", "Exterior / Body / Paint", 7],
  ["INTERIOR", "Interior & Electricals", 7],
  ["UNDERBODY", "Tyres, Brakes & Suspension", 7],
  ["DOCUMENTS", "Documents Verification", 7],
] as const;

export const CARS: MockCar[] = SEEDS.map((s, i) => {
  const model = MODELS.find((m) => m.name === s.model)!;
  const brand = BRANDS.find((b) => b.id === model.brandId)!;
  const variant = VARIANTS.find((v) => v.modelId === model.id && v.name === s.variant)!;
  const dealer = DEALERS.find((d) => d.id === (s.dealer ?? "d1"))!;
  const c = city(s.city);
  const title = `${s.year} ${brand.name} ${model.name} ${variant.name}`;
  const id = `v${i + 1}`;
  const day = String(1 + ((i * 7) % 28)).padStart(2, "0");
  return {
    id,
    slug: `${slug(title)}-${id}`,
    title,
    year: s.year,
    fuelType: variant.fuelType,
    transmission: variant.transmission,
    kmDriven: s.km,
    ownerCount: s.owners,
    expectedPrice: s.price,
    isNegotiable: true,
    emiAvailable: true,
    isFeatured: !!s.featured,
    isCertified: !!s.certified,
    status: s.status ?? "LIVE",
    coverUrl: asset(`/cars/${photoKey(model.name, variant.name)}.webp`),
    cutoutUrl: asset(`/cars/cutout/${photoKey(model.name, variant.name)}.webp`),
    city: { name: c.name, slug: c.slug },
    brand,
    model: { id: model.id, name: model.name, slug: model.slug },
    variant: { id: variant.id, name: variant.name },
    bodyType: (() => { const b = BODY_TYPES.find((x) => x.id === model.bodyTypeId)!; return { id: b.id, name: b.name }; })(),
    colour: s.colour,
    rtoCode: c.state === "Tamil Nadu" ? `TN${37 + (i % 30)}` : c.state === "Karnataka" ? "KA03" : c.state === "Telangana" ? "TS09" : c.state === "Maharashtra" ? "MH02" : "DL08",
    insuranceValidUntil: `2027-${String(1 + (i % 12)).padStart(2, "0")}-${day}`,
    description: `Well maintained ${model.name} with complete service history. ${s.owners === 1 ? "Single owner" : "Second owner"}, new tyres, no accident history. Available for test drive at our ${c.name} showroom.`,
    gallery: [{ id: `${id}-p1`, type: "photo" as const, mimeType: "image/webp", url: asset(`/cars/${photoKey(model.name, variant.name)}.webp`) }],
    dealer: { id: dealer.id, businessName: dealer.businessName, slug: dealer.slug, contactPhone: dealer.contactPhone, whatsappPhone: dealer.whatsappPhone, address: dealer.address, city: { name: CITIES.find((x) => x.id === dealer.cityId)!.name } },
    inspection: s.certified
      ? {
          id: `ins${i + 1}`,
          code: `VS-INS-${1000 + i}`,
          overallRating: s.rating ?? 4.5,
          remarks: "Vehicle in good overall condition. Minor cosmetic wear consistent with age.",
          reviewedAt: `2026-11-${day}T10:00:00.000Z`,
          hasReport: false,
          sections: SECTIONS.map(([code, t, total], si) => {
            const attention = (i + si) % 3 === 0 ? 1 : 0;
            const fail = code === "EXTERIOR" && (s.rating ?? 5) < 4.5 ? 1 : 0;
            return { code, title: t, ok: total - attention - fail, attention, fail };
          }),
        }
      : null,
    dealerId: dealer.id,
    submittedAt: `2026-12-${String(10 + (i % 9)).padStart(2, "0")}T09:00:00.000Z`,
    rejectionReason: null,
  };
});

export const TESTIMONIALS: Testimonial[] = [
  { id: "t1", authorName: "Priya S.", authorCity: "Coimbatore", body: "The inspection report told me exactly what I was buying. Smooth paperwork too.", rating: 5 },
  { id: "t2", authorName: "Arun K.", authorCity: "Chennai", body: "Got a call back from the dealer within 20 minutes of enquiring.", rating: 5 },
  { id: "t3", authorName: "Meena R.", authorCity: "Bengaluru", body: "Certified tag gave me confidence buying my first car.", rating: 4 },
];

// ── Leads & inspection jobs ──────────────────────────────────────────────
export interface MockLead { id: string; vehicleId: string; dealerId: string; name: string; phone: string; status: string; source: string; message: string | null; createdAt: string; lostReason?: string }
export const LEADS: MockLead[] = [
  { id: "l1", vehicleId: "v1", dealerId: "d1", name: "Vignesh R.", phone: "+919845012345", status: "NEW", source: "WEBSITE_FORM", message: null, createdAt: "2026-12-19T11:20:00.000Z" },
  { id: "l2", vehicleId: "v2", dealerId: "d1", name: "Lakshmi N.", phone: "+919790012345", status: "CONTACTED", source: "WHATSAPP_BUTTON", message: null, createdAt: "2026-12-18T15:05:00.000Z" },
  { id: "l3", vehicleId: "v6", dealerId: "d1", name: "Faisal A.", phone: "+919666012345", status: "TEST_DRIVE_SCHEDULED", source: "TEST_DRIVE_FORM", message: null, createdAt: "2026-12-17T09:40:00.000Z" },
  { id: "l4", vehicleId: "v8", dealerId: "d1", name: "Deepa K.", phone: "+919884012345", status: "NEGOTIATION", source: "CALL_BUTTON", message: null, createdAt: "2026-12-15T18:30:00.000Z" },
  { id: "l5", vehicleId: "v3", dealerId: "d2", name: "Rahul V.", phone: "+919500012345", status: "NEW", source: "WEBSITE_FORM", message: null, createdAt: "2026-12-19T08:10:00.000Z" },
  // the demo customer's own enquiries (matched to the customer by phone)
  { id: "l6", vehicleId: "v4", dealerId: "d1", name: "Priya S.", phone: "+919000000300", status: "NEW", source: "WEBSITE_FORM", message: "Is the service history available?", createdAt: "2026-12-20T10:15:00.000Z" },
  { id: "l7", vehicleId: "v3", dealerId: "d2", name: "Priya S.", phone: "+919000000300", status: "TEST_DRIVE_SCHEDULED", source: "TEST_DRIVE_FORM", message: null, createdAt: "2026-12-16T12:00:00.000Z" },
  { id: "l8", vehicleId: "v2", dealerId: "d1", name: "Priya S.", phone: "+919000000300", status: "CONTACTED", source: "WHATSAPP_BUTTON", message: null, createdAt: "2026-12-12T17:45:00.000Z" },
];

/** Landing-page call-back requests (PDI, certification, loans, insurance...). */
export const SERVICE_REQUEST_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
export interface MockServiceRequest extends ServiceRequest { id: string; status: (typeof SERVICE_REQUEST_STATUSES)[number]; createdAt: string }
export const SERVICE_REQUESTS: MockServiceRequest[] = [
  { id: "sr1", service: "INSURANCE_RENEWAL", name: "Priya S.", phone: "+919000000300", pincode: "641004", registration: "TN38AB1234", status: "NEW", createdAt: "2026-12-14T09:30:00.000Z" },
  { id: "sr2", service: "PDI_USED", name: "Arjun K.", phone: "+919845098765", pincode: "600041", registration: "", status: "NEW", createdAt: "2026-12-19T16:20:00.000Z" },
  { id: "sr3", service: "SELL_CAR", name: "Meena R.", phone: "+919443012345", pincode: "641018", registration: "TN66Z4321", status: "CONTACTED", createdAt: "2026-12-11T11:05:00.000Z" },
];

export interface MockJob { id: string; code: string; type: string; status: string; scheduledAt: string | null; vehicleId: string; dealerId: string; cityId: string; address: string }
export const JOBS: MockJob[] = [
  { id: "j1", code: "VS-JOB-2201", type: "CERTIFICATION", status: "ASSIGNED", scheduledAt: "2026-12-21T05:30:00.000Z", vehicleId: "v5", dealerId: "d1", cityId: "c1", address: "112 Avinashi Road, Peelamedu" },
  { id: "j2", code: "VS-JOB-2202", type: "CERTIFICATION", status: "ACCEPTED", scheduledAt: "2026-12-21T09:00:00.000Z", vehicleId: "v9", dealerId: "d1", cityId: "c3", address: "Whitefield Main Road" },
  { id: "j3", code: "VS-JOB-2203", type: "RE_INSPECTION", status: "ASSIGNED", scheduledAt: "2026-12-22T06:00:00.000Z", vehicleId: "v11", dealerId: "d2", cityId: "c6", address: "Sector 18, Noida" },
];

/** The fields a car card needs, as GET /public/vehicles returns them. */
export function toCard(c: MockCar) {
  return {
    id: c.id, slug: c.slug, title: c.title, year: c.year, fuelType: c.fuelType, transmission: c.transmission, kmDriven: c.kmDriven, ownerCount: c.ownerCount,
    expectedPrice: c.expectedPrice, isNegotiable: c.isNegotiable, emiAvailable: c.emiAvailable, isFeatured: c.isFeatured, isCertified: c.isCertified, status: c.status,
    coverUrl: c.coverUrl, cutoutUrl: c.cutoutUrl, colour: c.colour, city: c.city, brand: c.brand, model: c.model, variant: c.variant, bodyType: c.bodyType,
    dealer: { id: c.dealer.id, businessName: c.dealer.businessName, slug: c.dealer.slug },
  };
}
