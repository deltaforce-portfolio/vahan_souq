import type { Metadata } from "next";
import { asset } from "../utils/asset";
import { ALL_SERVICES_LIVE } from "./launch";

/**
 * Site-wide SEO settings, read at build time.
 *
 * NEXT_PUBLIC_SITE_URL      Public address of the site, including any base path
 *                           (e.g. https://www.vahansouq.com or https://<user>.github.io/vahan_souq). No trailing slash.
 * NEXT_PUBLIC_ALLOW_INDEXING "1" lets search engines index the site. Leave it unset for the demo / staging builds:
 *                           every page then carries <meta name="robots" content="noindex">, so demo listings never
 *                           reach Google and can't compete with the real domain later.
 */
export const SITE_NAME = "Vahan Souq";
export const SITE_TAGLINE = ALL_SERVICES_LIVE ? "Inspected used cars from verified dealers" : "Car inspections before you pay";
export const SITE_DESCRIPTION = ALL_SERVICES_LIVE
  ? "Buy engineer-inspected used cars from KYC-verified dealers across India. See the inspection report, estimate your EMI and contact the dealer directly."
  : "Book a 260-point inspection before you pay for a new or used car. Buying, selling, car loans and motor insurance are coming soon.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const SITE_ORIGIN = new URL(SITE_URL).origin;
export const INDEXABLE = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "1";

/** The GitHub Pages export serves every page as /path/ (trailingSlash: true); canonicals must match the served URL. */
const TRAILING_SLASH = process.env.STATIC_EXPORT === "1";

/** Absolute URL of a route, e.g. absoluteUrl("/used-cars/chennai") -> https://site/used-cars/chennai */
export function absoluteUrl(path = "/"): string {
  const clean = path === "/" ? "" : path.replace(/\/+$/, "");
  return `${SITE_URL}${clean}${TRAILING_SLASH || clean === "" ? "/" : ""}`;
}

/** Absolute URL of a file that already carries the base path (as asset() returns it). */
export function absoluteAsset(src: string): string {
  return /^https?:\/\//.test(src) ? src : `${SITE_ORIGIN}${src.startsWith("/") ? "" : "/"}${src}`;
}

/** Browser bar colour in each theme: the page background (--background in globals.css). */
export const THEME_COLORS = { light: "#ececec", dark: "#0e0e10" } as const;

/** 1200×630 JPEG, because WhatsApp, LinkedIn and others don't all show WebP previews. */
export const SHARE_IMAGE = { url: absoluteAsset(asset("/og.jpg")), width: 1200, height: 630, alt: "Vahan Souq: inspected on 260 points, then you decide" };

/**
 * Open Graph tags for a page. Next.js replaces the parent's `openGraph` as a whole, so a page that sets only `url` loses
 * the site name and share image; always go through this helper.
 */
export function openGraph(path: string, extra?: NonNullable<Metadata["openGraph"]>): Metadata["openGraph"] {
  return { type: "website", siteName: SITE_NAME, locale: "en_IN", url: path, images: [SHARE_IMAGE], ...extra } as Metadata["openGraph"];
}

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
