import "server-only";
import type { CarDetail } from "../types";
import { CARS } from "../mock/data";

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

/** City + slug for every public car, for building their pages ahead of time. */
export async function listPublicCarParams(): Promise<{ city: string; slug: string }[]> {
  return CARS.filter((c) => c.status === "LIVE" || c.status === "BOOKED").map((c) => ({ city: c.city?.slug ?? "india", slug: c.slug }));
}
