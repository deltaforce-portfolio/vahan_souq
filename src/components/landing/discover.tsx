"use client";
/**
 * Landing sections built from the live marketplace (demo data in frontend-only mode):
 *   BrowseByBudget  price-band tabs with body-type sub-tabs over a grid of cars
 *   QuickFind       one-tap filter chips and brand tiles
 *   ComparePairs    head-to-head tiles: two similar cars, one tap to compare
 *   CityTiles       cities with how many cars are live there and the lowest price
 * Nothing here is invented: every count and price comes from the listings.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowUpRight, Cog, Fuel, IndianRupee, MapPin, Scale, CarFront } from "lucide-react";
import { qs } from "@/lib/api/api";
import { useBodyTypes, useBrands, useCarSearch } from "@/lib/api/queries";
import { BUDGETS } from "@/lib/config/constants";
import { clearCompare, toggleCompare } from "@/lib/store/saved";
import type { CarCard as Car } from "@/lib/types";
import { cn, formatPriceShort } from "@/lib/utils/format";
import { CarCard, CarCardSkeleton } from "../common/car/car-card";
import { CarImage } from "../common/car/car-image";
import { RowHead, wrap } from "./kit";

const pill = (on: boolean) =>
  cn("inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors", on ? "bg-foreground text-white" : "bg-surface text-muted hover:text-foreground");
const range = (b: (typeof BUDGETS)[number] | undefined) => (b ? { minPrice: "min" in b ? b.min : undefined, maxPrice: "max" in b ? b.max : undefined } : {});
/** Budget tabs: "Any budget" first (index -1), then the shared price bands. */
const BANDS = [{ i: -1, label: "Any budget" }, ...BUDGETS.map((b, i) => ({ i, label: b.label }))];

/* ───────────── browse by budget ───────────── */

export function BrowseByBudget() {
  const [band, setBand] = useState(-1);
  const [body, setBody] = useState("");
  const bodyTypes = useBodyTypes();
  const params = { ...range(BUDGETS[band]), bodyTypeId: body || undefined, pageSize: 7, sort: "newest" };
  const cars = useCarSearch(params);
  const all = `/used-cars${qs({ ...range(BUDGETS[band]), bodyTypeId: body })}`;

  return (
    <section className={cn(wrap, "pt-16 sm:pt-20")}>
      <RowHead label="Browse" title="Cars in your budget." href="/used-cars" />
      <div role="tablist" aria-label="Budget" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {BANDS.map(({ i, label }) => (
          <button key={label} role="tab" aria-selected={band === i} onClick={() => setBand(i)} className={pill(band === i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-5 overflow-x-auto border-b border-foreground/10 px-4 sm:mx-0 sm:px-0" aria-label="Body type">
        {[{ id: "", name: "All body types" }, ...(bodyTypes.data ?? [])].map((t) => (
          <button
            key={t.id}
            onClick={() => setBody(t.id)}
            aria-pressed={body === t.id}
            className={cn("-mb-px shrink-0 border-b-2 py-3 text-sm font-medium transition-colors", body === t.id ? "border-accent text-foreground" : "border-transparent text-muted hover:text-foreground")}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {cars.isLoading ? (
          Array.from({ length: 4 }, (_, i) => <CarCardSkeleton key={i} />)
        ) : cars.data?.items.length ? (
          <>
            {cars.data.items.map((c) => <CarCard key={c.id} car={c} />)}
            <Link href={all} className="group flex min-h-[14rem] flex-col justify-between rounded-[1.75rem] bg-accent p-6 text-white transition-colors hover:bg-accent-hover">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/75">{BUDGETS[band]?.label ?? "All budgets"}</span>
              <span>
                <span className="block font-mono text-5xl font-bold tracking-[-0.04em]">{cars.data.total}</span>
                <span className="mt-1 flex items-center justify-between text-lg font-semibold">
                  {cars.data.total === 1 ? "car" : "cars"} · view all <ArrowUpRight className="h-5 w-5" aria-hidden />
                </span>
              </span>
            </Link>
          </>
        ) : (
          <div className="col-span-full rounded-[1.75rem] bg-surface p-8 text-center text-muted">
            No cars in this budget{body ? " and body type" : ""} right now. <Link href="/used-cars" className="font-semibold text-foreground underline underline-offset-4">See all used cars</Link>
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── quick find: chips + brands ───────────── */

export function QuickFind() {
  const brands = useBrands();
  const bodyTypes = useBodyTypes();
  const groups = [
    { icon: IndianRupee, title: "Budget", links: BUDGETS.slice(0, 4).map((b) => ({ label: b.label, href: `/used-cars${qs(range(b))}` })) },
    { icon: CarFront, title: "Body type", links: (bodyTypes.data ?? []).slice(0, 5).map((t) => ({ label: t.name, href: `/used-cars?bodyTypeId=${t.id}` })) },
    {
      icon: Fuel,
      title: "Fuel",
      links: [["Petrol", "PETROL"], ["Diesel", "DIESEL"], ["CNG", "CNG"], ["Electric", "ELECTRIC"]].map(([label, v]) => ({ label, href: `/used-cars?fuelTypes=${v}` })),
    },
    {
      icon: Cog,
      title: "More",
      links: [
        { label: "Automatic", href: "/used-cars?transmissions=AUTOMATIC" },
        { label: "IQ Certified", href: "/used-cars?certified=true" },
        { label: "Fresh arrivals", href: "/used-cars?sort=newest" },
        { label: "Lowest price", href: "/used-cars?sort=price_asc" },
      ],
    },
  ];
  return (
    <section className={cn(wrap, "pt-16 sm:pt-20")}>
      <RowHead label="Quick find" title="One tap to the cars you want." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map(({ icon: Icon, title, links }) => (
          <div key={title} className="rounded-[1.75rem] bg-surface p-5">
            <p className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-accent" aria-hidden />{title}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="inline-flex h-9 items-center rounded-full border border-foreground/15 px-3.5 text-[13px] transition-colors hover:border-foreground hover:bg-background">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      {!!brands.data?.length && (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
          {brands.data.map((b) => (
            <Link key={b.id} href={`/used-cars?brandIds=${b.id}`} className="group flex h-20 items-center justify-between rounded-2xl bg-surface px-5 transition-colors hover:bg-foreground hover:text-white">
              <span className="font-semibold tracking-[-0.01em]">{b.name}</span>
              <ArrowUpRight className="h-4 w-4 opacity-40 transition-opacity group-hover:opacity-100" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

/* ───────────── compare pairs ───────────── */

/** Up to three pairs of similar cars: same body type, different brands, prices within 30%. */
function pairUp(cars: Car[]): [Car, Car][] {
  const pairs: [Car, Car][] = [];
  const used = new Set<string>();
  for (const a of cars) {
    if (pairs.length === 3) break;
    if (used.has(a.id)) continue;
    const b = cars.find(
      (x) => !used.has(x.id) && x.id !== a.id && x.bodyType?.id === a.bodyType?.id && x.brand.id !== a.brand.id && a.expectedPrice && x.expectedPrice && Math.abs(a.expectedPrice - x.expectedPrice) / a.expectedPrice < 0.3,
    );
    if (b) {
      pairs.push([a, b]);
      used.add(a.id).add(b.id);
    }
  }
  return pairs;
}

export function ComparePairs() {
  const router = useRouter();
  const cars = useCarSearch({ pageSize: 60, sort: "newest" });
  const pairs = useMemo(() => pairUp(cars.data?.items ?? []), [cars.data]);
  if (!cars.isLoading && !pairs.length) return null;

  const open = (a: Car, b: Car) => {
    clearCompare();
    toggleCompare(a.id);
    toggleCompare(b.id);
    router.push("/compare");
  };

  return (
    <section className={cn(wrap, "pt-16 sm:pt-20")}>
      <RowHead label="Compare" title="Two cars, side by side." href="/compare" cta="Compare any cars">
        Similar cars on the marketplace right now. Compare specs, price and EMI in one view.
      </RowHead>
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        {pairs.map(([a, b]) => (
          <article key={a.id + b.id} className="rounded-[1.75rem] bg-surface p-4">
            <div className="relative grid grid-cols-2 gap-3">
              {[a, b].map((c) => (
                <div key={c.id}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-background">
                    <CarImage url={c.coverUrl} alt={c.title} brand={c.brand.name} colour={c.colour} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug">{c.title}</p>
                  <p className="mt-1 font-mono text-sm font-bold">{c.expectedPrice ? formatPriceShort(c.expectedPrice) : "Price on request"}</p>
                </div>
              ))}
              <span className="absolute left-1/2 top-[calc((100%-4.5rem)/2)] grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white ring-4 ring-surface">VS</span>
            </div>
            <button onClick={() => open(a, b)} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-foreground/15 text-sm font-semibold transition-colors hover:border-foreground hover:bg-foreground hover:text-white">
              <Scale className="h-4 w-4" aria-hidden /> Compare these two
            </button>
          </article>
        ))}
        {cars.isLoading && Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton-pulse h-72 rounded-[1.75rem] bg-surface" />)}
      </div>
    </section>
  );
}

/* ───────────── cities ───────────── */

export function CityTiles() {
  const cars = useCarSearch({ pageSize: 100 });
  const cities = useMemo(() => {
    const by = new Map<string, { name: string; slug: string; count: number; from: number; cover: Car }>();
    for (const c of cars.data?.items ?? []) {
      if (!c.city) continue;
      const cur = by.get(c.city.slug);
      const price = c.expectedPrice ?? Infinity;
      if (!cur) by.set(c.city.slug, { ...c.city, count: 1, from: price, cover: c });
      else {
        cur.count++;
        if (price < cur.from) cur.from = price;
      }
    }
    return [...by.values()].sort((x, y) => y.count - x.count);
  }, [cars.data]);
  if (!cars.isLoading && !cities.length) return null;

  return (
    <section className={cn(wrap, "pt-16 sm:pt-20")}>
      <RowHead label="Near you" title="Used cars by city." href="/used-cars" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cities.map((c) => (
          <Link key={c.slug} href={`/used-cars/${c.slug}`} className="group relative flex min-h-[13rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-surface p-4">
            <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
              <CarImage url={c.cover.coverUrl} alt="" brand={c.cover.brand.name} colour={c.cover.colour} />
            </div>
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" aria-hidden />
            <span className="relative text-[#fafafa]">
              <span className="flex items-center gap-1.5 text-lg font-semibold"><MapPin className="h-4 w-4 text-accent" aria-hidden />{c.name}</span>
              <span className="mt-1 block text-sm text-[#fafafa]/75">
                {c.count} {c.count === 1 ? "car" : "cars"}{Number.isFinite(c.from) ? ` · from ${formatPriceShort(c.from)}` : ""}
              </span>
            </span>
          </Link>
        ))}
        {cars.isLoading && Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton-pulse min-h-[13rem] rounded-[1.75rem] bg-surface" />)}
      </div>
    </section>
  );
}
