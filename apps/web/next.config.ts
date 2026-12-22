import type { NextConfig } from "next";

/**
 * GitHub Pages build (STATIC_EXPORT=1, set by .github/workflows/deploy-pages.yml): a plain static
 * site in ./out, served under /<repo-name>. Local `npm run dev` / `npm run build` are unchanged.
 */
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  // Static export can't use cacheComponents / partial prefetching yet (Next 16), so they're off for that build.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  ...(staticExport && { output: "export", trailingSlash: true, basePath, images: { unoptimized: true } }),
  // Static export leaves out app/robots.ts and app/sitemap.ts (the only .ts route files): export needs
  // `dynamic = "force-static"` on them, which cacheComponents (normal builds) rejects. The export is the noindexed demo
  // on a GitHub Pages sub-path, where crawlers ignore robots.txt anyway. Any .ts route added later is also skipped here.
  ...(staticExport && { pageExtensions: ["tsx", "jsx", "js"] }),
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
