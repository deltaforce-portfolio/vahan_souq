import type { MetadataRoute } from "next";
import { CARS, CITIES } from "@/lib/mock/data";
import { absoluteAsset, absoluteUrl } from "@/lib/config/site";
import { carHref } from "@/lib/utils/format";
import { GUIDES } from "@/components/guides/content";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

/** Indexable pages only: no login, dashboard, compare, or filter (?query) URLs. */
export default function sitemap(): MetadataRoute.Sitemap {
  const live = CARS.filter((c) => c.status === "LIVE" || c.status === "BOOKED");
  const latest = (cars: typeof live) => cars.reduce<string | undefined>((m, c) => (c.submittedAt && (!m || c.submittedAt > m) ? c.submittedAt : m), undefined);

  // Left out until they open: the pages only say "Coming soon" and aren't indexed.
  const afterLaunch: MetadataRoute.Sitemap = [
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
    { url: absoluteUrl("/loans"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/insurance"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/sell"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/become-dealer"), changeFrequency: "monthly", priority: 0.5 },
  ];

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...(ALL_SERVICES_LIVE ? afterLaunch : []),
    { url: absoluteUrl("/book"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/sample-report"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/guides"), lastModified: GUIDES.reduce((m, g) => (g.updated > m ? g.updated : m), ""), changeFrequency: "monthly", priority: 0.6 },
    ...GUIDES.map((g) => ({ url: absoluteUrl(`/guides/${g.slug}`), lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
    // /privacy and /terms join once legal review removes their noindex
  ];
}
