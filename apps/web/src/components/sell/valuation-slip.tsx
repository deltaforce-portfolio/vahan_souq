"use client";
/**
 * "Valuation slip": a rough price range for the visitor's own car, styled like the loan slip. Two figures:
 * what a dealer is likely to offer (80–90% of the retail estimate, as on the car page's exchange card) and
 * what a private sale might fetch (the retail estimate ±5%). Labelled as an estimate, never a valuation.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Photo } from "@/components/common/photo";
import { cutout } from "@/lib/config/cutouts";
import { EXCHANGE_MODELS, estimateValue } from "@/lib/data/car-specs";
import { cn, formatPriceShort } from "@/lib/utils/format";
import { Dropdown, NumberField } from "../common/ui";

const tag = "font-mono text-xs uppercase tracking-[0.18em] text-muted";
const MODEL_OPTIONS = EXCHANGE_MODELS.map((m) => ({ value: m.key, label: m.label }));
const YEAR_OPTIONS = Array.from({ length: 15 }, (_, i) => String(2026 - i)).map((y) => ({ value: y, label: y }));
const OWNERS = [
  { value: 1, label: "1st" },
  { value: 2, label: "2nd" },
  { value: 3, label: "3rd+" },
] as const;

const round = (n: number) => Math.round(n / 1000) * 1000;

export function ValuationSlip() {
  const [model, setModel] = useState(EXCHANGE_MODELS[0].key);
  const [year, setYear] = useState(2019);
  const [km, setKm] = useState<number | null>(50000);
  const [owners, setOwners] = useState(1);

  const m = EXCHANGE_MODELS.find((x) => x.key === model) ?? EXCHANGE_MODELS[0];
  const ready = km != null;
  const retail = estimateValue(m.newPrice, year, km ?? 0, owners);
  const dealer = [round(retail * 0.8), round(retail * 0.9)];
  const privateSale = [round(retail * 0.95), round(retail * 1.05)];
  const range = (r: number[]) => (ready ? `${formatPriceShort(r[0])} – ${formatPriceShort(r[1])}` : "—");

  return (
    <div className="relative">
      {/* phones and tablets: the car stands on the edge of the slip */}
      <Photo
        {...cutout("i20")}
        alt=""
        sizes="(min-width: 1024px) 1px, (min-width: 640px) 320px, 240px"
        className="pointer-events-none relative z-[1] -mb-3 ml-auto mr-3 w-[58%] max-w-60 drop-shadow-[0_14px_10px_rgba(0,0,0,0.25)] sm:absolute sm:bottom-full sm:right-2 sm:-mb-3.5 sm:mr-0 sm:w-[40%] sm:max-w-80 lg:hidden"
      />
      <div className="rounded-[1.75rem] bg-surface shadow-[0_30px_60px_-34px_rgba(0,0,0,0.35)] sm:max-lg:grid sm:max-lg:grid-cols-2">
        <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4 max-sm:px-5 sm:max-lg:col-span-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">Valuation slip</span>
          <span className={tag}>Estimate</span>
        </div>

        <div className="grid grid-cols-1 gap-5 px-5 py-6 max-lg:content-start max-lg:gap-4 max-lg:py-5 sm:px-6">
          <div>
            <p className={cn(tag, "mb-1.5")} aria-hidden>Model</p>
            <Dropdown label="Your car's model" value={model} onChange={setModel} options={MODEL_OPTIONS} searchable />
          </div>

          <div className="grid grid-cols-1 gap-5 max-lg:gap-3 min-[360px]:grid-cols-2">
            <div>
              <p className={cn(tag, "mb-1.5")} aria-hidden>Year</p>
              <Dropdown label="Year of registration" value={String(year)} onChange={(v) => setYear(Number(v))} options={YEAR_OPTIONS} searchable={false} />
            </div>
            <div>
              <p className={cn(tag, "mb-1.5")} aria-hidden>Kilometres</p>
              <NumberField label="Kilometres driven" unit="km" value={km} onChange={setKm} min={0} max={999999} step={5000} placeholder="Kilometres driven" />
            </div>
          </div>

          <fieldset>
            <legend className={tag}>Owners</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-full bg-background p-1">
              {OWNERS.map((o) => (
                <label
                  key={o.value}
                  className={cn(
                    "cursor-pointer rounded-full py-1.5 text-center pointer-coarse:py-3 font-mono text-xs font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
                    owners === o.value ? "bg-foreground text-white" : "text-muted hover:text-foreground",
                  )}
                >
                  <input type="radio" name="sell-owners" value={o.value} checked={owners === o.value} onChange={() => setOwners(o.value)} className="sr-only" aria-label={`${o.label} owner`} />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {/* result: the bottom of the slip */}
        <div className="ink-below-lg border-t border-dashed border-foreground/20 px-6 pb-6 pt-5 max-lg:m-2 max-lg:rounded-[1.4rem] max-lg:border-0 max-lg:bg-foreground max-lg:p-4 max-lg:text-white min-[360px]:max-lg:p-5 sm:max-lg:flex sm:max-lg:flex-col" aria-live="polite">
          <dl className="grid gap-5 max-lg:gap-4">
            <div>
              <dt className={cn(tag, "max-lg:tracking-[0.1em] max-lg:text-white/60")}>Likely private-sale price</dt>
              <dd className="mt-1 font-mono text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-none tracking-[-0.05em] max-lg:mt-2 max-lg:text-[5.8vw] sm:max-lg:text-[min(3vw,1.75rem)]">{range(privateSale)}</dd>
            </div>
            <div className="border-t border-foreground/10 pt-4 max-lg:border-white/15">
              <dt className={cn(tag, "max-lg:tracking-[0.1em] max-lg:text-white/60")}>Likely dealer offer</dt>
              <dd className="mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-foreground/80 max-lg:text-lg max-lg:text-white/85">{range(dealer)}</dd>
            </div>
          </dl>

          <Link
            href="/sell?service=SELL_CAR#book"
            scroll={false}
            onClick={() => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" })}
            className="group mt-6 flex h-14 max-lg:mt-5 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Sell my car
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
          </Link>
          <p className="mt-3 text-xs text-muted max-lg:text-white/60">
            A rough estimate from the model, year, kilometres and owners, not a valuation or an offer. Condition, variant and service history change the real price.
          </p>
        </div>
      </div>
    </div>
  );
}
