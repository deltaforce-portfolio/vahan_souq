"use client";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { useState } from "react";
import { useBodyTypes, useBrands, useTestimonials } from "@/lib/api/queries";
import { BUDGETS } from "@/lib/config/constants";
import { qs } from "@/lib/api/api";
import { cn, emi, formatINR, formatPriceShort } from "@/lib/utils/format";
import { CarArt } from "../common/car/car-art";
import { Photo } from "@/components/common/photo";
import { cutout, type CutoutKey } from "@/lib/config/cutouts";

const display = "text-4xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl";
/** A representative cut-out per body type (photos in /public/cars/cutout). */
const BODY_PHOTO: Record<string, CutoutKey> = { hatchback: "i20", sedan: "verna", suv: "xuv700", muv: "ertiga", "compact-suv": "punch", pickup: "thar" };

function SectionHead({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
        {eyebrow}
      </p>
      <h2 className={cn("mt-3", display)}>{title}</h2>
      {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
    </div>
  );
}

/** Budget / body type / brand explorer. */
export function ExploreCars() {
  const [tab, setTab] = useState<"budget" | "body" | "brand">("budget");
  const brands = useBrands();
  const bodyTypes = useBodyTypes();
  const tabs = [
    { id: "budget", label: "Budget" },
    { id: "body", label: "Body type" },
    { id: "brand", label: "Brand" },
  ] as const;
  const tile = "group relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] bg-surface p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-18px_rgba(0,0,0,0.3)]";

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHead eyebrow="Explore" title="Find the right car for you" />
        <div role="tablist" className="mb-8 inline-flex self-start rounded-full bg-surface p-1 md:self-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn("rounded-full px-5 py-2.5 text-sm font-medium transition-colors", tab === t.id ? "bg-foreground text-white" : "text-muted hover:text-foreground")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "budget" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {BUDGETS.map((b, i) => (
            <Link key={b.label} href={`/used-cars${qs({ minPrice: "min" in b ? b.min : undefined, maxPrice: "max" in b ? b.max : undefined })}`} className={cn(tile, "min-h-36")}>
              <span className="text-xs text-muted">{["Starter hatchbacks", "City cars", "Family cars", "Compact SUVs", "SUVs & premium", "Luxury picks"][i]}</span>
              <span className="mt-6 flex items-end justify-between gap-2">
                <span className="text-lg font-semibold leading-tight">{b.label}</span>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-background transition-colors group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}

      {tab === "body" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {bodyTypes.isLoading && Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 animate-pulse rounded-[1.75rem] bg-surface" />)}
          {bodyTypes.data?.map((b) => (
            <Link key={b.id} href={`/used-cars${qs({ bodyTypeId: b.id })}`} className={cn(tile, "min-h-40")}>
              <span className="text-sm font-semibold">{b.name}</span>
              <span className="mt-4 flex h-24 items-center justify-center rounded-2xl bg-background px-2 py-2">
                {BODY_PHOTO[b.slug] ? (
                  <Photo {...cutout(BODY_PHOTO[b.slug])} alt="" sizes="200px" className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <CarArt className="transition-transform duration-500 group-hover:translate-x-1" />
                )}
              </span>
            </Link>
          ))}
          {bodyTypes.data?.length === 0 && <p className="text-sm text-muted">No body types yet.</p>}
        </div>
      )}

      {tab === "brand" && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {brands.isLoading && Array.from({ length: 6 }, (_, i) => <div key={i} className="h-32 animate-pulse rounded-[1.75rem] bg-surface" />)}
          {brands.data?.map((b) => (
            <Link key={b.id} href={`/used-cars${qs({ brandIds: b.id })}`} className={cn(tile, "items-center gap-3 text-center")}>
              <span className="grid h-14 w-14 place-items-center rounded-full bg-background text-xl font-semibold transition-colors group-hover:bg-foreground group-hover:text-white">{b.name.charAt(0)}</span>
              <span className="text-sm font-medium">{b.name}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function EmiTeaser() {
  const [price, setPrice] = useState(600000);
  const monthly = Math.round(emi(price * 0.8, 10.5, 60));
  const budget = BUDGETS.find((b) => ("min" in b ? price >= b.min : true) && ("max" in b ? price <= b.max : true));
  const pct = ((price - 200000) / (2500000 - 200000)) * 100;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-3 md:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-between min-w-0 rounded-[2.25rem] bg-panel p-6 sm:p-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Plan your budget
            </p>
            <h2 className={cn("mt-3", display)}>Know your EMI before you shop</h2>
            <p className="mt-3 max-w-md text-foreground/70">Drag to set a car price and see an indicative monthly payment. Many listed cars are eligible for financing.</p>
          </div>
          <Link
            href={`/used-cars${qs({ minPrice: budget && "min" in budget ? budget.min : undefined, maxPrice: budget && "max" in budget ? budget.max : undefined })}`}
            className="mt-8 inline-flex h-12 items-center gap-3 self-start rounded-full bg-foreground p-1 pl-6 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
          >
            Show cars in this budget
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
          </Link>
        </div>
        <div className="min-w-0 rounded-[2.25rem] bg-surface p-6 sm:p-10">
          <label htmlFor="emi-price" className="flex items-baseline justify-between text-sm text-muted">
            Car price <span className="text-3xl font-medium tracking-tight text-foreground">{formatPriceShort(price)}</span>
          </label>
          <input
            id="emi-price"
            type="range"
            min={200000}
            max={2500000}
            step={50000}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="mt-6 h-2 w-full cursor-pointer appearance-none rounded-full accent-[#d6402f]"
            style={{ background: `linear-gradient(to right, var(--accent) ${pct}%, var(--background) ${pct}%)` }}
          />
          <div className="mt-2 flex justify-between text-xs text-muted"><span>₹2 Lakh</span><span>₹25 Lakh</span></div>
          <div className="mt-8 rounded-[1.5rem] bg-background p-6">
            <p className="text-sm text-muted">Estimated EMI</p>
            <p className="mt-1 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{formatINR(monthly)}<span className="text-base font-normal text-muted">/month</span></p>
            <p className="mt-3 text-xs text-muted">20% down payment · 10.5% p.a. · 5 years. Indicative only; final rate depends on the lender.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  const t = useTestimonials();
  if (!t.data?.length) return null;
  return (
    <section id="reviews" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12">
      <SectionHead eyebrow="Reviews" title="Loved by car buyers" subtitle="Real words from people who bought through Vahan Souq" />
      <div role="region" aria-label="Customer reviews" tabIndex={0} className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:px-0">
        {t.data.map((x, i) => (
          <figure key={x.id} className={cn("flex w-[85%] shrink-0 snap-start flex-col justify-between rounded-[1.75rem] p-7 md:w-auto", i === 1 ? "theme-island bg-foreground text-white" : "bg-surface")}>
            <div>
              <div className="flex gap-0.5 text-amber-500" role="img" aria-label={`${x.rating} out of 5`}>
                {Array.from({ length: 5 }, (_, s) => <Star key={s} className={`h-4 w-4 ${s < x.rating ? "fill-current" : "opacity-25"}`} aria-hidden />)}
              </div>
              <blockquote className="mt-5 text-lg leading-snug tracking-tight">“{x.body}”</blockquote>
            </div>
            <figcaption className="mt-8 flex items-center gap-3">
              <span className={cn("grid h-10 w-10 place-items-center rounded-full text-sm font-semibold", i === 1 ? "bg-white/10" : "bg-background")}>{x.authorName.charAt(0)}</span>
              <span>
                <span className="block text-sm font-semibold">{x.authorName}</span>
                {x.authorCity && <span className={cn("block text-xs", i === 1 ? "text-white/60" : "text-muted")}>{x.authorCity}</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
