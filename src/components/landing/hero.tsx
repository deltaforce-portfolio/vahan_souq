"use client";
/**
 * Full-screen hero with one task widget for the whole platform: Buy / Inspect / Sell / Loan tabs over the same card,
 * the annotated car on the right, and a trust row along the bottom. Every tab ends on a real page of the site.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, ClipboardCheck, FileText, Search, ShieldCheck, Store, type LucideIcon } from "lucide-react";
import { qs } from "@/lib/api/api";
import { useBrands, useCities } from "@/lib/api/queries";
import { BUDGETS } from "@/lib/config/constants";
import { asset } from "@/lib/utils/asset";
import { cn, emi, formatINR, formatPriceShort } from "@/lib/utils/format";
import { Dropdown } from "../common/ui";
import { CHECKPOINTS, IQ_FEE, MODULES } from "./content";
import { PlateStart } from "./plate";

const mono = "font-mono text-xs uppercase tracking-[0.2em]";
const wrap = "px-4 sm:px-6 lg:px-10 2xl:px-16";

type Tab = "buy" | "inspect" | "sell" | "loan";
const TABS: { id: Tab; label: string }[] = [
  { id: "buy", label: "Buy" },
  { id: "inspect", label: "Inspect" },
  { id: "sell", label: "Sell" },
  { id: "loan", label: "Loan" },
];

const TRUST: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: ClipboardCheck, title: `${CHECKPOINTS}-point inspection`, body: "New or used, where the car is" },
  { icon: FileText, title: "Report before you pay", body: "PDF and a link you can share" },
  { icon: BadgeCheck, title: "IQ Certified badge", body: "The approved report on the listing" },
  { icon: ShieldCheck, title: "OTP-verified enquiries", body: "Real buyers, for sellers and dealers" },
];

const QUICK_BUY = [
  { label: "Under ₹5 Lakh", href: "/used-cars?maxPrice=500000" },
  { label: "IQ Certified", href: "/used-cars?certified=true" },
  { label: "Automatic", href: "/used-cars?transmissions=AUTOMATIC" },
  { label: "Electric", href: "/used-cars?fuelTypes=ELECTRIC" },
];

function BuyTab() {
  const router = useRouter();
  const brands = useBrands();
  const cities = useCities();
  const [brandId, setBrandId] = useState("");
  const [budget, setBudget] = useState("");
  const [citySlug, setCitySlug] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const b = budget ? BUDGETS[Number(budget)] : undefined;
    router.push(`/used-cars${qs({ brandIds: brandId, citySlug, minPrice: b && "min" in b ? b.min : undefined, maxPrice: b && "max" in b ? b.max : undefined })}`);
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Dropdown label="Brand" value={brandId} onChange={setBrandId} options={[{ value: "", label: "Any brand" }, ...(brands.data?.map((b) => ({ value: b.id, label: b.name })) ?? [])]} />
        <Dropdown label="Budget" value={budget} onChange={setBudget} options={[{ value: "", label: "Any budget" }, ...BUDGETS.map((b, i) => ({ value: String(i), label: b.label }))]} />
        <Dropdown label="City" value={citySlug} onChange={setCitySlug} options={[{ value: "", label: "All cities" }, ...(cities.data?.map((c) => ({ value: c.slug, label: c.name })) ?? [])]} />
      </div>
      <button type="submit" className="group flex h-14 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
        <span className="inline-flex items-center gap-2"><Search className="h-4 w-4" aria-hidden /> Search used cars</span>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
      </button>
      <div className="flex flex-wrap gap-2 pt-1">
        {QUICK_BUY.map((q) => (
          <Link key={q.href} href={q.href} className="inline-flex h-9 items-center rounded-full border border-foreground/15 px-3.5 text-[13px] transition-colors hover:border-foreground">
            {q.label}
          </Link>
        ))}
      </div>
    </form>
  );
}

function SellTab() {
  const opts = [
    { href: "/sell", icon: ArrowUpRight, title: "Sell my car", body: "List it yourself, take OTP-verified enquiries" },
    { href: "/become-dealer", icon: Store, title: "List my showroom", body: "Bulk-listing plans and a lead manager" },
  ];
  return (
    <div className="space-y-3">
      {opts.map(({ href, icon: Icon, title, body }) => (
        <Link key={href} href={href} className="group flex items-center justify-between gap-4 rounded-2xl border border-foreground/15 p-4 transition-colors hover:border-foreground">
          <span>
            <span className="block font-semibold">{title}</span>
            <span className="block text-sm text-muted">{body}</span>
          </span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-background transition-colors group-hover:bg-accent group-hover:text-white"><Icon className="h-4 w-4" aria-hidden /></span>
        </Link>
      ))}
      <p className="px-1 text-xs text-muted">
        Get it IQ Certified first ({IQ_FEE} + GST) and buyers can open the {CHECKPOINTS}-point report from your listing.
      </p>
    </div>
  );
}

/** Same defaults as the car page's calculator: 20% down, 10.5% a year, 5 years. An estimate, not an offer. */
function LoanTab() {
  const [price, setPrice] = useState(600000);
  const monthly = Math.round(emi(price * 0.8, 10.5, 60));
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="hero-price" className={cn(mono, "text-muted")}>Car price</label>
          <span className="font-mono text-lg font-bold">{formatPriceShort(price)}</span>
        </div>
        <input id="hero-price" type="range" min={100000} max={3000000} step={50000} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-3 w-full accent-[var(--accent)]" />
      </div>
      <div className="flex items-end justify-between rounded-2xl bg-background p-4">
        <span>
          <span className={cn(mono, "block text-muted")}>EMI from</span>
          <span className="mt-1 block font-mono text-3xl font-bold tracking-[-0.03em]">{formatINR(monthly)}<span className="text-base font-normal text-muted">/mo</span></span>
        </span>
        <span className="text-right text-xs text-muted">20% down · 10.5% · 5 years<br />Estimate only</span>
      </div>
      <Link href={`/loans?price=${price}&kind=USED`} className="group flex h-14 w-full items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
        Check my loan options
        <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" aria-hidden /></span>
      </Link>
    </div>
  );
}

export function LandingHero() {
  const [tab, setTab] = useState<Tab>("buy");
  const spots = MODULES.map((m, i) => ({ ...m, n: i + 1 })).filter((m) => m.spot);

  return (
    <section className="px-2 pt-2 sm:px-3">
      <div className="grid-paper relative flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden rounded-[2rem] bg-panel">
        <div className="pointer-events-none absolute -right-[10%] top-[6%] h-[70%] w-[65%] rounded-full bg-accent/10 blur-3xl" aria-hidden />

        <div className={cn(wrap, "relative grid flex-1 items-center gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10 lg:py-[min(3rem,4vh)]")}>
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2.6rem,min(5.4vw,8vh),5.6rem)] font-medium leading-[0.95] tracking-[-0.05em]">
              Buy, sell and inspect cars, with <span className="font-mono font-bold tracking-[-0.06em] text-accent">{CHECKPOINTS}</span> checks behind every one.
            </h1>

            {/* the task widget */}
            <div className="mt-[min(2rem,3.5vh)] rounded-[1.75rem] bg-surface p-4 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)] sm:p-5">
              <div role="tablist" aria-label="What do you want to do?" className="mb-4 grid grid-cols-4 gap-1 rounded-full bg-background p-1">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    id={`hero-tab-${t.id}`}
                    aria-selected={tab === t.id}
                    aria-controls="hero-panel"
                    onClick={() => setTab(t.id)}
                    className={cn("h-10 rounded-full text-sm font-semibold transition-colors", tab === t.id ? "bg-foreground text-white" : "text-muted hover:text-foreground")}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div id="hero-panel" role="tabpanel" aria-labelledby={`hero-tab-${tab}`}>
                {tab === "buy" && <BuyTab />}
                {tab === "inspect" && <PlateStart />}
                {tab === "sell" && <SellTab />}
                {tab === "loan" && <LoanTab />}
              </div>
            </div>
          </div>

          <div className="relative hidden sm:block">
            <div className="relative mx-auto max-w-4xl lg:max-w-[min(56rem,95vh)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out; same pattern as the marketplace hero */}
              <img src={asset("/cars/cutout/creta.webp")} alt="SUV marked with the areas covered by the inspection" fetchPriority="high" width={1100} height={625} className="animate-car-in block h-auto w-full drop-shadow-[0_30px_24px_rgba(0,0,0,0.25)]" />
              {spots.map(({ n, title, spot }) => (
                <span key={n} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot![0]}%`, top: `${spot![1]}%` }}>
                  <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 motion-reduce:hidden" aria-hidden />
                  <span className="group/spot relative grid h-7 w-7 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white ring-4 ring-white/50 sm:h-8 sm:w-8" tabIndex={0} aria-label={title}>
                    {n}
                    <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-white shadow-lg group-hover/spot:block group-focus/spot:block">{title}</span>
                  </span>
                </span>
              ))}
            </div>
            <p className={cn(mono, "mt-4 text-center text-muted")}>Hover a marker: where the engineer looks</p>
          </div>
        </div>

        {/* trust row */}
        <ul className={cn(wrap, "relative grid grid-cols-2 gap-x-4 gap-y-3 border-t border-foreground/10 bg-surface/70 py-4 backdrop-blur-sm lg:grid-cols-4")}>
          {TRUST.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-background text-accent"><Icon className="h-5 w-5" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-tight">{title}</span>
                <span className="block truncate text-xs text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
