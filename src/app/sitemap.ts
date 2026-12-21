import type { MetadataRoute } from "next";
import { CARS, CITIES } from "@/lib/mock/data";
import { absoluteAsset, absoluteUrl } from "@/lib/site";
import { carHref } from "@/lib/format";

/** Indexable pages only: no login, dashboard, compare, or filter (?query) URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const live = CARS.filter((c) => c.status === "LIVE" || c.status === "BOOKED");
  const latest = (cars: typeof live) => cars.reduce<string | undefined>((m, c) => (c.submittedAt && (!m || c.submittedAt > m) ? c.submittedAt : m), undefined);

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/marketplace"), lastModified: latest(live), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/used-cars"), lastModified: latest(live), changeFrequency: "daily", priority: 0.9 },
    ...CITIES.filter((city) => live.some((c) => c.city?.slug === city.slug)).map((city) => ({
      url: absoluteUrl(`/used-cars/${city.slug}`),
      lastModified: latest(live.filter((c) => c.city?.slug === city.slug)),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...live.map((c) => ({
      url: absoluteUrl(carHref(c)),
      lastModified: c.submittedAt ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: c.coverUrl ? [absoluteAsset(c.coverUrl)] : undefined,
    })),
    { url: absoluteUrl("/become-dealer"), changeFrequency: "monthly", priority: 0.5 },
  ];
}
