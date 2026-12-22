"use client";
/**
 * "Valuation slip": a rough price range for the visitor's own car, styled like the loan slip. Two figures:
 * what a dealer is likely to offer (80–90% of the retail estimate, as on the car page's exchange card) and
 * what a private sale might fetch (the retail estimate ±5%). Labelled as an estimate, never a valuation.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { EXCHANGE_MODELS, estimateValue } from "@/lib/data/car-specs";
import { cn, formatPriceShort } from "@/lib/utils/format";
import { Dropdown, NumberField } from "../common/ui";

const tag = "font-mono text-[11px] uppercase tracking-[0.18em] text-muted";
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
    <div className="rounded-[1.75rem] bg-surface shadow-[0_30px_60px_-34px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between border-b border-dashed border-foreground/20 px-6 py-4">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em]">Valuation slip</span>
        <span className={tag}>Estimate</span>
      </div>

      <div className="grid gap-5 px-6 py-6">
        <div>
          <p className={cn(tag, "mb-1.5")} aria-hidden>Model</p>
          <Dropdown label="Your car's model" value={model} onChange={setModel} options={MODEL_OPTIONS} searchable />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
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
                  "cursor-pointer rounded-full py-1.5 text-center font-mono text-xs font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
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
      <div className="border-t border-dashed border-foreground/20 px-6 pb-6 pt-5" aria-live="polite">
        <dl className="grid gap-5">
          <div>
            <dt className={tag}>Likely private-sale price</dt>
            <dd className="mt-1 font-mono text-[clamp(1.9rem,4vw,2.6rem)] font-bold leading-none tracking-[-0.05em]">{range(privateSale)}</dd>
          </div>
          <div className="border-t border-foreground/10 pt-4">
            <dt className={tag}>Likely dealer offer</dt>
            <dd className="mt-1 font-mono text-xl font-bold tracking-[-0.03em] text-foreground/80">{range(dealer)}</dd>
          </div>
        </dl>

        <Link
          href="/sell?service=SELL_CAR#book"
          scroll={false}
          onClick={() => document.getElementById("book")?.scrollIntoView({ behavior: "smooth" })}
          className="group mt-6 flex h-14 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover"
        >
          Sell my car
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
        </Link>
        <p className="mt-3 text-[11px] text-muted">
          A rough estimate from the model, year, kilometres and owners, not a valuation or an offer. Condition, variant and service history change the real price.
        </p>
      </div>
    </div>
  );
}
