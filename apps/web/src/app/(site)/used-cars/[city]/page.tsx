import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { CarCard } from "@/components/common/car/car-card";
import { ListingSkeleton } from "@/components/common/feedback/page-loader";
import { CARS, CITIES } from "@/lib/mock/data";
import { carHref, formatPriceShort } from "@/lib/utils/format";
import { absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { comingSoonMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

/**
 * Server-rendered city landing page (/used-cars/chennai). Unlike /used-cars, whose results load in the browser,
 * this page's HTML already contains every car in the city, so search engines can rank it for "used cars in <city>"
 * and follow the links to each car page.
 */
type Props = { params: Promise<{ city: string }> };

const isPublic = (status: string) => status === "LIVE" || status === "BOOKED";

function cityData(slug: string) {
  const city = CITIES.find((c) => c.slug === slug);
  if (!city) return null;
  const cars = CARS.filter((c) => c.city?.slug === slug && isPublic(c.status)).sort((a, b) => Number(b.isCertified) - Number(a.isCertified) || b.year - a.year);
  const prices = cars.map((c) => c.expectedPrice).filter((p): p is number => !!p);
  const count = (key: (c: (typeof cars)[number]) => string | undefined) =>
    Object.entries(cars.reduce<Record<string, number>>((m, c) => { const k = key(c); if (k) m[k] = (m[k] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return {
    city,
    cars,
    certified: cars.filter((c) => c.isCertified).length,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    brands: count((c) => c.brand.name),
    bodyTypes: count((c) => c.bodyType?.name),
    dealers: new Set(cars.map((c) => c.dealer.id)).size,
  };
}

export async function generateStaticParams() {
  return CITIES.filter((city) => CARS.some((c) => c.city?.slug === city.slug && isPublic(c.status))).map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!ALL_SERVICES_LIVE) return comingSoonMetadata("buy");
  const { city: slug } = await params;
  const d = cityData(slug);
  if (!d) return { title: "City not found", robots: { index: false } };
  const n = d.cars.length;
  const range = d.minPrice ? ` from ${formatPriceShort(d.minPrice)}` : "";
  return {
    title: `Used Cars in ${d.city.name} – ${n} Inspected Cars for Sale`,
    description: `Buy used cars in ${d.city.name}${range}. ${n} cars from verified dealers${d.certified ? `, ${d.certified} engineer-certified` : ""}. Compare prices, check EMI and book a test drive.`,
    alternates: { canonical: `/used-cars/${d.city.slug}` },
    openGraph: openGraph(`/used-cars/${d.city.slug}`),
  };
}

export default untilLaunch("buy", CityPage);

function CityPage({ params }: Props) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CityContent params={params} />
    </Suspense>
  );
}

async function CityContent({ params }: Props) {
  const { city: slug } = await params;
  const d = cityData(slug);
  if (!d || d.cars.length === 0) notFound();
  const { city, cars } = d;
  const others = CITIES.filter((c) => c.slug !== city.slug && CARS.some((car) => car.city?.slug === c.slug && isPublic(car.status)));

  const faqs = [
    {
      q: `How much does a used car cost in ${city.name}?`,
      a: d.minPrice && d.maxPrice
        ? `Cars listed in ${city.name} on Vahan Souq currently range from ${formatPriceShort(d.minPrice)} to ${formatPriceShort(d.maxPrice)}. Each car page has an EMI calculator so you can check the monthly cost.`
        : `Prices depend on model, year and condition. Each car page has an EMI calculator so you can check the monthly cost.`,
    },
    {
      q: `Are the used cars in ${city.name} inspected?`,
      a: `${d.certified} of the ${cars.length} cars in ${city.name} are certified: a Vahan Souq engineer has inspected them across engine, body, interior, tyres and brakes, and documents. The report is on each car's page.`,
    },
    {
      q: `Who sells these cars?`,
      a: `Cars are listed by ${d.dealers} dealer${d.dealers === 1 ? "" : "s"} in and around ${city.name} who have passed KYC checks. You contact the dealer directly by call, WhatsApp or a test-drive request.`,
    },
  ];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Used cars in ${city.name}`,
        url: absoluteUrl(`/used-cars/${city.slug}`),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: cars.length,
          itemListElement: cars.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(carHref(c)), name: c.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Used cars", item: absoluteUrl("/used-cars") },
          { "@type": "ListItem", position: 3, name: `Used cars in ${city.name}` },
        ],
      },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-foreground">Home</Link> /</li>
          <li><Link href="/used-cars" className="hover:text-foreground">Used cars</Link> /</li>
          <li className="text-foreground" aria-current="page">{city.name}</li>
        </ol>
      </nav>

      <h1 className="mt-4 text-3xl font-light tracking-tight sm:text-[2.6rem]">Used cars in {city.name}</h1>
      <p className="mt-3 max-w-3xl text-muted">
        {cars.length} used car{cars.length === 1 ? "" : "s"} for sale in {city.name}, {city.state}
        {d.minPrice && d.maxPrice ? `, priced ${formatPriceShort(d.minPrice)} to ${formatPriceShort(d.maxPrice)}` : ""}, from KYC-verified dealers.
        {d.certified > 0 && ` ${d.certified} ${d.certified === 1 ? "is" : "are"} certified with a full engineer inspection report.`}
        {d.brands.length > 0 && ` Popular here: ${d.brands.slice(0, 3).join(", ")}.`}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={`/used-cars?citySlug=${city.slug}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground pl-5 pr-1.5 text-sm font-semibold text-white">
          Filter cars in {city.name}
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
        </Link>
        {d.certified > 0 && (
          <Link href={`/used-cars?citySlug=${city.slug}&certified=true`} className="inline-flex h-11 items-center rounded-full bg-surface px-5 text-sm font-medium">
            Certified only
          </Link>
        )}
      </div>

      <h2 className="sr-only">Cars for sale in {city.name}</h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cars.map((c) => (
          <li key={c.id} className="flex"><CarCard car={c} className="w-full" /></li>
        ))}
      </ul>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <h2 className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">Buying a used car in {city.name}</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-[1.5rem] bg-surface px-6 py-5">
              <h3 className="font-medium">{f.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {others.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-medium">Used cars in other cities</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.slug}>
                <Link href={`/used-cars/${c.slug}`} className="inline-flex h-10 items-center rounded-full bg-surface px-4 text-sm font-medium hover:shadow-md">Used cars in {c.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
