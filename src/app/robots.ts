import type { MetadataRoute } from "next";
import { INDEXABLE, SITE_URL } from "@/lib/config/site";

/**
 * Crawlers only read robots.txt at the root of a host. On a GitHub Pages project site (/<repo>/robots.txt)
 * it is ignored, so the per-page robots meta tags set in the layout are what actually controls indexing there.
 */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", allow: "/" } }; // pages carry noindex; crawlers must be able to see it
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/login", "/activate", "/forgot-password", "/reset-password"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
