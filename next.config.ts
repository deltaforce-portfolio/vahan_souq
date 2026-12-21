import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
