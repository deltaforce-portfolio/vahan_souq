import "server-only";
import type { CarDetail } from "./types";
import { CARS } from "./mock/data";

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
