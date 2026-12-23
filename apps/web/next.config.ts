import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/config/security-headers";

/**
 * GitHub Pages build (STATIC_EXPORT=1, set by .github/workflows/deploy-pages.yml): a plain static
 * site in ./out, served under /<repo-name>. Local `npm run dev` / `npm run build` are unchanged.
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

/** Public files that keep their name when replaced: a day in the browser, then checked again in the background. */
const MEDIA_CACHE = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Static export can't use cacheComponents / partial prefetching yet (Next 16), so they're off for that build.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport && { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } }),
  // Static export leaves out app/robots.ts and app/sitemap.ts (the only .ts route files): export needs
  // `dynamic = "force-static"` on them, which cacheComponents (normal builds) rejects. The export is the noindexed demo
  // on a GitHub Pages sub-path, where crawlers ignore robots.txt anyway. Any .ts route added later is also skipped here.
  ...(staticExport && { pageExtensions: ["tsx", "jsx", "js"] }),
  ...(!staticExport && {
    headers: async () => [
      {
        source: "/:path*",
        headers: securityHeaders({ dev: process.env.NODE_ENV === "development", https: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://") }),
      },
      ...["/cars/:path*", "/illustrations/:path*", "/icons/:path*"].map((source) => ({ source, headers: MEDIA_CACHE })),
    ],
  }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Frontend-only mode: no API proxy. The NestJS backend is archived in ../_archive/backend and
  // requests are served by src/lib/mock/api.ts.
};

export default nextConfig;
