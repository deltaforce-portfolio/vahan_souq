import "server-only";
import type { CarCard, CarDetail, Paginated } from "../types";
import { CARS, DEALERS, toCard } from "../mock/data";

/**
 * Server-side lookup of a public car page (used by the page and its metadata).
 * Frontend-only mode: reads the bundled demo data instead of the archived API.
 * Cars approved or enquired about in the browser demo are not visible here until reload in the browser.
 */
export async function getPublicCar(slug: string): Promise<CarDetail | null> {
  const car = CARS.find((c) => c.slug === slug && (c.status === "LIVE" || c.status === "BOOKED"));
  if (!car) return null;
  const detail: CarDetail & Partial<Pick<typeof car, "dealerId" | "submittedAt" | "rejectionReason">> = { ...car };
  delete detail.dealerId;
  delete detail.submittedAt;
  delete detail.rejectionReason;
  return detail;
}

/** What /used-cars shows before any filter: newest cars first, plus the counts on the tabs. */
export interface ListingFirstPage { cars: Paginated<CarCard>; certified: number; featured: number }

/** Rendered into the HTML of /used-cars, so the cars are there before (and without) JavaScript. Same rules as GET /public/vehicles. */
export async function getListingFirstPage(pageSize: number): Promise<ListingFirstPage> {
  const active = new Set(DEALERS.filter((d) => d.status === "ACTIVE").map((d) => d.id));
  const cars = CARS.filter((c) => (c.status === "LIVE" || c.status === "BOOKED") && active.has(c.dealerId)).sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
  return {
    cars: { items: cars.slice(0, pageSize).map(toCard), total: cars.length, page: 1, pageSize },
    certified: cars.filter((c) => c.isCertified).length,
    featured: cars.filter((c) => c.isFeatured).length,
  };
}

/** City + slug for every public car, for building their pages ahead of time. */
export async function listPublicCarParams(): Promise<{ city: string; slug: string }[]> {
  return CARS.filter((c) => c.status === "LIVE" || c.status === "BOOKED").map((c) => ({ city: c.city?.slug ?? "india", slug: c.slug }));
}
