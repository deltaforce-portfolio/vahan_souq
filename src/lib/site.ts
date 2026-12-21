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
export const SITE_TAGLINE = "Inspected used cars from verified dealers";
export const SITE_DESCRIPTION =
  "Buy engineer-inspected used cars from KYC-verified dealers across India. See the inspection report, estimate your EMI and contact the dealer directly.";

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

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
