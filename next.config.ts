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
