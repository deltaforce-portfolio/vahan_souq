import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/config/site";
import { asset } from "@/lib/utils/asset";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

/** Lets people add the site to their home screen and open it like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: asset("/"),
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    lang: "en-IN",
    start_url: asset("/"),
    scope: asset("/"),
    display: "standalone",
    background_color: "#ececec",
    theme_color: "#ececec",
    categories: ["shopping", "business"],
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      ...(ALL_SERVICES_LIVE ? [{ name: "Browse used cars", url: asset("/used-cars") }] : []),
      { name: "Book an inspection", url: asset("/book") },
    ],
  };
}
