"use client";
/** Extra sections of the car page: highlights, specs, value check, running costs, exchange, FAQ, similar cars. */
import { useState } from "react";
import { BadgeCheck, CalendarCheck, Check, ChevronDown, Fuel, Gauge, Minus, Repeat, ShieldCheck, UserRound, Zap } from "lucide-react";
import type { CarDetail } from "@/lib/types";
import { estimateValue, EXCHANGE_MODELS, FEATURES, FUEL_PRICE, getSpecs, priceVerdict, type ModelSpecs } from "@/lib/car-specs";
import { cn, emi, formatINR, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/format";
import { CarRail } from "../home/car-rail";
import { Pill } from "../inspect/kit";

const card = "rounded-[2rem] bg-white p-5 sm:p-6";
const fmtMonth = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—");

/* ── highlights ─────────────────────────────────────────────── */
export function Highlights({ car }: { car: CarDetail }) {
  const specs = getSpecs(car);
  const age = Math.max(1, 2026 - car.year);
  const perYear = (car.kmDriven ?? 0) / age;
  const items = [
    car.ownerCount === 1 && { icon: UserRound, title: "First owner", body: "Bought new by the seller" },
    car.kmDriven != null && perYear < 10000 && { icon: Gauge, title: "Low km for its age", body: `About ${formatKm(Math.round(perYear / 100) * 100)} a year` },
    car.inspection && { icon: BadgeCheck, title: "Inspected", body: `${car.inspection.sections.reduce((a, s) => a + s.ok + s.attention + s.fail, 0)} checks by our engineer` },
    car.insuranceValidUntil && { icon: ShieldCheck, title: "Insured", body: `Valid till ${fmtMonth(car.insuranceValidUntil)}` },
    car.fuelType === "ELECTRIC" && { icon: Zap, title: "Electric", body: "Low running cost, no fuel bills" },
    specs && car.fuelType !== "ELECTRIC" && { icon: Fuel, title: specs.economy, body: "Claimed fuel economy" },
    car.transmission !== "MANUAL" && { icon: Repeat, title: "Automatic", body: `${titleCase(car.transmission)} gearbox` },
    car.year >= 2022 && { icon: CalendarCheck, title: `${car.year} model`, body: "Recent, current design" },
  ].filter(Boolean) as { icon: typeof Fuel; title: string; body: string }[];

  return (
    <section aria-label="Highlights" className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
      {items.slice(0, 4).map(({ icon: Icon, title, body }) => (
        <div key={title} className="min-w-[60%] rounded-[1.6rem] bg-white/70 p-4 sm:min-w-0">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-background"><Icon className="h-4 w-4" aria-hidden /></span>
          <p className="mt-3 text-sm font-medium">{title}</p>
          <p className="text-xs text-muted">{body}</p>
        </div>
      ))}
    </section>
  );
}

/* ── specs / features / documents ───────────────────────────── */
type SpecTab = "specs" | "features" | "documents";

export function SpecsCard({ car }: { car: CarDetail }) {
  const [tab, setTab] = useState<SpecTab>("specs");
  const [all, setAll] = useState(false);
  const s = getSpecs(car);

  return (
    <section id="specs" aria-labelledby="specs-h" className={cn(card, "scroll-mt-28")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="specs-h" className="text-lg">Specs & features</h2>
        <div className="flex gap-1.5" role="tablist">
          {(["specs", "features", "documents"] as const).map((t) => (
            <Pill key={t} role="tab" aria-selected={tab === t} active={tab === t} onClick={() => setTab(t)}>
              {t === "specs" ? "Specifications" : t === "features" ? "Features" : "Documents"}
            </Pill>
          ))}
        </div>
      </div>

      {tab === "specs" && <SpecGrid car={car} s={s} />}

      {tab === "features" && (
        s ? (
          <>
            <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {(all ? FEATURES : FEATURES.slice(0, 10)).map((f) => {
                const has = s.features.includes(f);
                return (
                  <li key={f} className={cn("flex items-center gap-2.5 text-sm", !has && "text-muted line-through decoration-foreground/20")}>
                    <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full", has ? "bg-ok" : "bg-background")}>
                      {has ? <Check className="h-3.5 w-3.5" aria-label="Has" /> : <Minus className="h-3.5 w-3.5" aria-label="Not available" />}
                    </span>
                    {f}
                  </li>
                );
              })}
            </ul>
            <button onClick={() => setAll((a) => !a)} className="mt-4 inline-flex items-center gap-1 text-sm font-medium">
              {all ? "Show fewer" : `Show all ${FEATURES.length} features`} <ChevronDown className={cn("h-4 w-4 transition-transform", all && "rotate-180")} />
            </button>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted">Feature list not available for this model yet. Ask the dealer.</p>
        )
      )}

      {tab === "documents" && (
        <ul className="mt-5 divide-y divide-foreground/5">
          {[
            ["Registration (RC)", `Original RC · ${car.rtoCode ?? "—"}`, true],
            ["Insurance", car.insuranceValidUntil ? `Comprehensive, valid till ${fmtMonth(car.insuranceValidUntil)}` : "Ask the dealer", !!car.insuranceValidUntil],
            ["Loan on the car", "None declared by the dealer", true],
            ["Pollution certificate (PUC)", car.fuelType === "ELECTRIC" ? "Not needed for electric cars" : "Valid", true],
            ["Service records", car.inspection ? "Checked during inspection" : "Ask the dealer", !!car.inspection],
            ["Ownership transfer", "Dealer handles the RC transfer paperwork", true],
          ].map(([k, v, ok]) => (
            <li key={k as string} className="flex items-center gap-3 py-3 text-sm">
              <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full", ok ? "bg-ok" : "bg-amber-400")}><Check className="h-3.5 w-3.5" aria-hidden /></span>
              <span className="w-44 shrink-0 text-muted">{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-[11px] text-muted">
        {tab === "documents" ? "As declared by the dealer. Check the originals before you pay." : "Typical figures for this model and trim, not measured on this car. Confirm with the dealer."}
      </p>
    </section>
  );
}

function SpecGrid({ car, s }: { car: CarDetail; s: ModelSpecs | null }) {
  const rows: [string, string | number][] = [
    ["Fuel", titleCase(car.fuelType)],
    ["Transmission", titleCase(car.transmission)],
    ["Kilometres", formatKm(car.kmDriven)],
    ["Ownership", ownerLabel(car.ownerCount)],
    ...(s
      ? ([
          [car.fuelType === "ELECTRIC" ? "Battery" : "Engine", s.engine],
          ["Power", s.power],
          ["Torque", s.torque],
          [car.fuelType === "ELECTRIC" ? "Range" : "Economy", s.economy],
          ["Seats", s.seats],
          ["Boot space", s.boot],
          ["Airbags", s.airbags],
          ["Fuel tank", s.tank],
        ] as [string, string | number][])
      : []),
  ];
  return (
    <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[1.4rem] bg-foreground/10 sm:grid-cols-4">
      {rows.map(([k, v]) => (
        <div key={k} className="bg-white p-3.5">
          <dt className="text-[11px] text-muted">{k}</dt>
          <dd className="mt-0.5 text-sm font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── value: price check + running costs ─────────────────────── */
const VERDICT = {
  great: { label: "Great price", note: "below our estimate", cls: "bg-ok" },
  fair: { label: "Fair price", note: "close to our estimate", cls: "bg-foreground text-white" },
  high: { label: "Above estimate", note: "room to negotiate", cls: "bg-amber-400" },
} as const;

export function ValueCards({ car }: { car: CarDetail }) {
  const s = getSpecs(car);
  const [kmMonth, setKmMonth] = useState(1000);
  if (!s || !car.expectedPrice) return null;

  const est = estimateValue(s.newPrice, car.year, car.kmDriven ?? 0, car.ownerCount ?? 1);
  const lo = Math.round(est * 0.93), hi = Math.round(est * 1.07);
  const { verdict, diffPct } = priceVerdict(car.expectedPrice, est);
  const v = VERDICT[verdict];
  // place the price on a scale from 20% under to 20% over the estimate
  const pos = Math.max(2, Math.min(98, ((car.expectedPrice / est - 0.8) / 0.4) * 100));

  const fuel = FUEL_PRICE[car.fuelType] ?? FUEL_PRICE.PETROL;
  const fuelMonth = Math.round((kmMonth / s.kmPerUnit) * fuel.price);
  const insuranceYear = Math.round((car.expectedPrice * 0.032) / 100) * 100;
  const serviceYear = Math.round((s.newPrice * 0.009 + (car.fuelType === "ELECTRIC" ? 0 : 3000)) / 100) * 100;
  const emiMonth = Math.round(emi(car.expectedPrice * 0.8, 10.5, 60));
  const monthly = fuelMonth + Math.round(insuranceYear / 12) + Math.round(serviceYear / 12);

  return (
    <section id="value" className="grid scroll-mt-28 gap-4 md:grid-cols-2" aria-label="Value">
      <div className={card}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg">Is the price right?</h2>
          <span className={cn("rounded-full px-3 py-1 text-xs font-medium", v.cls)}>{v.label}</span>
        </div>
        <p className="mt-1 text-xs text-muted">
          {formatPriceShort(car.expectedPrice)} is {Math.abs(diffPct)}% {diffPct >= 0 ? "above" : "below"} our estimate for a {car.year} {car.model.name} with {formatKm(car.kmDriven)}: {v.note}.
        </p>
        <div className="relative mt-8">
          <div className="flex h-2.5 overflow-hidden rounded-full">
            <span className="w-[37.5%] bg-ok" />
            <span className="w-[32.5%] bg-foreground/80" />
            <span className="flex-1 bg-amber-400" />
          </div>
          <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[10px] text-white" style={{ left: `${pos}%` }}>
            This car
          </span>
          <span className="absolute -top-1 h-4.5 w-1 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-white" style={{ left: `${pos}%` }} aria-hidden />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-muted">
          <span>Great</span>
          <span>Fair {formatPriceShort(lo)} – {formatPriceShort(hi)}</span>
          <span>High</span>
        </div>
        <p className="mt-4 text-[11px] text-muted">Rough estimate from the model’s new price, age, km and owners. Not a valuation.</p>
      </div>

      <div className={card}>
        <h2 className="text-lg">Running cost</h2>
        <p className="mt-1 text-xs text-muted">Estimated monthly cost to keep it on the road, besides any EMI.</p>
        <p className="mt-4 text-3xl font-light tracking-tight">{formatINR(monthly)}<span className="text-sm text-muted"> /month</span></p>
        <label className="mt-4 block text-xs">
          <span className="flex justify-between"><span>I drive</span><span className="text-muted">{kmMonth.toLocaleString("en-IN")} km a month</span></span>
          <input type="range" min={300} max={3000} step={100} value={kmMonth} onChange={(e) => setKmMonth(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent)]" aria-label="Kilometres per month" />
        </label>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex justify-between"><span className="text-muted">{car.fuelType === "ELECTRIC" ? "Charging" : "Fuel"} (₹{fuel.price}/{fuel.unit})</span><span>{formatINR(fuelMonth)}</span></li>
          <li className="flex justify-between"><span className="text-muted">Insurance ({formatINR(insuranceYear)}/yr)</span><span>{formatINR(Math.round(insuranceYear / 12))}</span></li>
          <li className="flex justify-between"><span className="text-muted">Service & upkeep ({formatINR(serviceYear)}/yr)</span><span>{formatINR(Math.round(serviceYear / 12))}</span></li>
          <li className="flex justify-between border-t border-foreground/5 pt-1.5"><span className="text-muted">With EMI (20% down, 5 yrs)</span><span className="font-medium">{formatINR(monthly + emiMonth)}</span></li>
        </ul>
      </div>
    </section>
  );
}

/* ── exchange estimator ─────────────────────────────────────── */
export function ExchangeCard({ onSend }: { onSend: (text: string) => void }) {
  const [model, setModel] = useState(EXCHANGE_MODELS[0].key);
  const [year, setYear] = useState(2018);
  const [km, setKm] = useState(60000);
  const m = EXCHANGE_MODELS.find((x) => x.key === model)!;
  const retail = estimateValue(m.newPrice, year, km);
  const lo = Math.round((retail * 0.8) / 1000) * 1000, hi = Math.round((retail * 0.9) / 1000) * 1000;
  const field = "h-10 w-full rounded-full bg-background px-4 text-sm outline-none focus:ring-1 focus:ring-foreground";

  return (
    <section className={card} aria-labelledby="exch-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="exch-h" className="text-lg">Exchange your old car</h2>
        <p className="text-xs text-muted">Get a rough trade-in value, then ask the dealer</p>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <select aria-label="Your car's model" value={model} onChange={(e) => setModel(e.target.value)} className={field}>
          {EXCHANGE_MODELS.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
        </select>
        <select aria-label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))} className={field}>
          {Array.from({ length: 13 }, (_, i) => 2025 - i).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select aria-label="Kilometres driven" value={km} onChange={(e) => setKm(Number(e.target.value))} className={field}>
          {[20000, 40000, 60000, 80000, 100000, 130000].map((k) => <option key={k} value={k}>{(k / 1000).toFixed(0)}k km</option>)}
        </select>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] bg-background/70 p-4">
        <div>
          <p className="text-[11px] text-muted">Likely trade-in value</p>
          <p className="text-2xl font-light tracking-tight">{formatPriceShort(lo)} – {formatPriceShort(hi)}</p>
        </div>
        <Pill active onClick={() => onSend(`I'd like to exchange my ${year} ${m.label} (${km.toLocaleString("en-IN")} km) against this car. What can you offer?`)}>
          Ask for an exchange offer
        </Pill>
      </div>
      <p className="mt-3 text-[11px] text-muted">Indicative only. The dealer quotes the final price after seeing your car.</p>
    </section>
  );
}

/* ── FAQ ─────────────────────────────────────────────────────── */
export function CarFaq({ car }: { car: CarDetail }) {
  const faqs = [
    ["Is this car still available?", `It's listed as ${car.status === "BOOKED" ? "booked: someone has reserved it, but you can ask to be next in line" : "available"}. Send the dealer a message to confirm before you visit.`],
    ["Can I negotiate the price?", car.isNegotiable ? "Yes, the dealer has marked the price as negotiable. Use the price check above to see how it compares." : "The dealer has marked this as a fixed price."],
    ["Can I get a loan?", car.emiAvailable ? "Yes. Use the EMI calculator to estimate your monthly payment; the dealer can connect you with lenders." : "Ask the dealer about finance options."],
    ["How does the test drive work?", `Request a slot with the "Test drive" option. The dealer confirms the time, and you drive the car at their ${car.city?.name ?? ""} showroom.`],
    ["Who handles the RC transfer?", "The dealer handles the ownership-transfer paperwork. Check the original RC and insurance before paying."],
    ["What does “Inspected” mean?", car.inspection ? "A Vahan Souq engineer checked the car on 38 points. Point at the dots on the car, or see the list on the right, for the results." : "This car hasn't been inspected by Vahan Souq. You can ask the dealer to book one."],
  ];
  return (
    <section className={card} aria-labelledby="faq-h">
      <h2 id="faq-h" className="text-lg">Questions buyers ask</h2>
      <div className="mt-3 divide-y divide-foreground/5">
        {faqs.map(([q, a]) => (
          <details key={q} className="group py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium">
              {q}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mt-2 text-sm text-foreground/75">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ── similar cars ────────────────────────────────────────────── */
export function SimilarCars({ car }: { car: CarDetail }) {
  const p = car.expectedPrice ?? 0;
  return (
    <div className="-mx-4">
      <CarRail
        title="Similar cars"
        subtitle={`${car.bodyType?.name ?? "Cars"} around ${formatPriceShort(p)}`}
        params={{ ...(car.bodyType ? { bodyTypeId: car.bodyType.id } : {}), minPrice: Math.round(p * 0.6), maxPrice: Math.round(p * 1.5), excludeId: car.id }}
        href={`/used-cars?${car.bodyType ? `bodyTypeId=${car.bodyType.id}&` : ""}minPrice=${Math.round(p * 0.6)}&maxPrice=${Math.round(p * 1.5)}`}
      />
    </div>
  );
}
