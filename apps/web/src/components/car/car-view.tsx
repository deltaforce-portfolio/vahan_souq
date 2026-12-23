"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Bell, BellRing, Camera, ChevronRight, FileText, GitCompareArrows, Heart, MessageCircle, Search, Share2, Sparkles, Store, X } from "lucide-react";
import Link from "next/link";
import type { CarDetail } from "@/lib/types";
import { api } from "@/lib/api/api";
import { cn, emi, formatINR, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { COMPARE_MAX, toggleCompare, togglePriceAlert, toggleSaved, useCompare, usePriceAlerts, useSaved } from "@/lib/store/saved";
import { CarFaq, ExchangeCard, Highlights, SimilarCars, SpecsCard, ValueCards } from "./car-sections";
import { CarStage, Chip, inspectionTotals, Pill, Ring, RoundIcon, sectionTone, TickBar, toneBg, type Tone } from "../common/inspect/kit";
import { EnquiryComposer, type Source } from "./enquiry-composer";
import { recordRecent } from "@/lib/store/recent";
import { RecentRail } from "../common/car/recent-rail";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "specs", label: "Specs & features" },
  { id: "value", label: "Price check" },
  { id: "inspection", label: "Inspection" },
  { id: "dealer", label: "Dealer" },
];

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

export function CarView({ car }: { car: CarDetail }) {
  const router = useRouter();
  const saved = useSaved().includes(car.id);
  const [view, setView] = useState<View>(car.cutoutUrl ? "studio" : "photo");
  const [spot, setSpot] = useState<string | null>(null);
  const [mode, setMode] = useState<Source>("WEBSITE_FORM");
  const [message, setMessage] = useState(`Hi, is the ${car.title} still available? I'd like to know the best price.`);
  const [toast, setToast] = useState<string | null>(null);
  const tab = useScrollSpy(TABS.map((t) => t.id));
  const ins = car.inspection;
  const sections = ins?.sections ?? [];

  // recently viewed (this browser) and the dealer's view count
  useEffect(() => {
    recordRecent(car.id);
    void api(`/public/vehicles/${car.id}/view`, { method: "POST" }).catch(() => {});
  }, [car.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  function compose(m: Source, text?: string) {
    setMode(m);
    if (text) setMessage(text);
    document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: car.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied");
      }
    } catch {
      /* user closed the share sheet */
    }
  }

  async function report() {
    try {
      const { url } = await api<{ url: string }>(`/public/vehicles/${car.slug}/report`);
      window.open(url, "_blank", "noopener");
    } catch {
      setToast("The PDF report isn't available in the demo");
    }
  }

  const chips = [
    ins ? `#${ins.code} Inspection` : null,
    `${formatPriceShort(car.expectedPrice)} Price`,
    car.rtoCode ? `${car.rtoCode} RTO` : null,
    formatKm(car.kmDriven),
    titleCase(car.fuelType),
    car.transmission.length <= 3 ? car.transmission : titleCase(car.transmission),
    car.ownerCount ? ownerLabel(car.ownerCount) : null,
    car.city?.name,
    car.colour,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-2">
      {/* top bar: section pills + actions */}
      <div className="flex items-center justify-between gap-3">
        <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" aria-label="Sections">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              aria-current={tab === t.id ? "true" : undefined}
              className={cn(
                "inline-flex h-10 items-center whitespace-nowrap rounded-full px-4 text-[13px] transition-colors",
                tab === t.id ? "bg-white font-medium shadow-sm" : "border border-foreground/15 hover:border-foreground/40",
              )}
            >
              {t.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 gap-2">
          <RoundIcon label={saved ? "Remove from shortlist" : "Save to shortlist"} active={saved} onClick={() => toggleSaved(car.id)}>
            <Heart className={cn("h-4 w-4", saved && "fill-current")} />
          </RoundIcon>
          <RoundIcon label="Share" onClick={share}><Share2 className="h-4 w-4" /></RoundIcon>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${car.title} for ${formatPriceShort(car.expectedPrice)} on Vahan Souq: `)}`}
            onClick={(e) => {
              // add the page address at click time (the server render doesn't know the full URL)
              e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`${car.title} for ${formatPriceShort(car.expectedPrice)} on Vahan Souq: ${window.location.href}`)}`;
            }}
            target="_blank"
            rel="noopener"
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
            className="grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 place-items-center rounded-full bg-white text-foreground shadow-sm transition-colors hover:bg-[#25D366] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* back + breadcrumb + search */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button onClick={() => (history.length > 1 ? router.back() : router.push("/used-cars"))} aria-label="Back" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/70 hover:bg-white">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1 text-sm text-muted">
          <Link href="/used-cars" className="hover:text-foreground">Used cars</Link>
          {car.city && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <Link href={`/used-cars/${car.city.slug}`} className="hover:text-foreground">{car.city.name}</Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <Link href={`/used-cars?brandIds=${car.brand.id}`} className="hover:text-foreground">{car.brand.name}</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="truncate text-foreground">{car.model.name}</span>
        </nav>
        <form action="/used-cars" className="ml-auto hidden h-11 w-72 items-center gap-2 rounded-full bg-white/70 px-4 focus-within:bg-white md:flex">
          <Search className="h-4 w-4 text-muted" aria-hidden />
          <input name="q" aria-label="Search other cars" placeholder={`Other ${car.model.name} cars`} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <X className="h-4 w-4 text-muted" aria-hidden />
        </form>
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* ── left ── */}
        <div className="min-w-0 space-y-6 max-lg:contents">
          <section id="overview" className="relative scroll-mt-28 pt-5">
            <span className="absolute inset-x-14 top-0 h-12 rounded-t-[2rem] bg-white/35" aria-hidden />
            <span className="absolute inset-x-7 top-2.5 h-12 rounded-t-[2rem] bg-white/60" aria-hidden />
            <div className="relative rounded-[2.2rem] bg-white p-5 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-normal tracking-tight sm:text-3xl">
                    {car.brand.name} {car.model.name} {car.variant?.name}
                  </h1>
                  <p className="mt-1 text-xs text-muted">
                    {car.year} · {car.bodyType?.name ?? "Car"}{car.isCertified ? " · Certified" : ""}{car.status === "BOOKED" ? " · Booked" : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Pill onClick={() => compose("TEST_DRIVE_FORM", `I'd like to test drive the ${car.title}.`)}>Test drive</Pill>
                  <Pill onClick={() => compose("WEBSITE_FORM")}>Enquire</Pill>
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {chips.map((c) => <li key={c}><Chip>{c}</Chip></li>)}
              </ul>

              <div className="relative mt-5">
                <CarStage
                  car={car}
                  view={view}
                  sections={view === "studio" ? sections : null}
                  active={spot}
                  onActive={setSpot}
                  priority
                  sizes="(min-width: 1024px) 760px, 92vw"
                  className="aspect-[4/3] sm:aspect-[16/8.5]"
                />
                <StageToolbar
                  view={view}
                  onView={car.cutoutUrl && car.coverUrl ? setView : undefined}
                  onReport={ins ? report : undefined}
                />
              </div>
              {view === "studio" && sections.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <Legend tone="ok" label="Passed" />
                  <Legend tone="attention" label="Worth a look" />
                  <Legend tone="issue" label="Issue" />
                  <span className="ml-auto hidden sm:inline">Point at a dot to see what the engineer checked</span>
                </p>
              )}
            </div>
          </section>

          <Highlights car={car} />

          <div className="min-w-0 space-y-6 max-lg:order-3">
          <SpecsCard car={car} />
          <ValueCards car={car} />
          <EnquiryComposer
            vehicleId={car.id}
            title={car.title}
            mode={mode}
            onMode={setMode}
            message={message}
            onMessage={setMessage}
            suggestions={[
              "Is the price negotiable?",
              "Can I see the service history?",
              "Has it been in any accident?",
              "Do you offer loan help?",
              `When can I see it in ${car.city?.name ?? "person"}?`,
            ]}
          />
          <ExchangeCard onSend={(text) => compose("WEBSITE_FORM", text)} />

          {car.description && (
            <section className="rounded-[2rem] bg-white/60 p-6">
              <h2 className="text-lg">About this car</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/80">{car.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
                <Fact k="Registered" v={car.rtoCode ?? "—"} />
                <Fact k="Insurance till" v={car.insuranceValidUntil ? new Date(car.insuranceValidUntil).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—"} />
                <Fact k="Colour" v={car.colour ?? "—"} />
                <Fact k="Ownership" v={ownerLabel(car.ownerCount)} />
              </dl>
            </section>
          )}
          <CarFaq car={car} />
          </div>
        </div>

        {/* ── right: inspection panel ── */}
        <aside className="min-w-0 space-y-4 max-lg:order-2 lg:sticky lg:top-24 lg:self-start">
          <BuyBox
            car={car}
            onReserve={() => compose("WEBSITE_FORM", `I'd like to reserve the ${car.title}. Please hold it for me and tell me the next steps.`)}
            onTestDrive={() => compose("TEST_DRIVE_FORM", `I'd like to test drive the ${car.title}.`)}
            onToast={setToast}
          />
          <InspectionPanel car={car} spot={spot} onSpot={setSpot} onReport={report} onAsk={() => compose("WEBSITE_FORM", `Could you arrange a Vahan Souq inspection for the ${car.title}?`)} />
        </aside>
      </div>

      <SimilarCars car={car} />
      <RecentRail exclude={car.id} />

      {/* mobile buy bar, sits above the bottom navigation */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 rounded-full bg-white p-1.5 pl-5 max-[359px]:gap-1.5 max-[359px]:pl-4 shadow-[0_12px_30px_rgba(0,0,0,0.18)] md:bottom-6 lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-light leading-tight max-[359px]:text-base">{formatPriceShort(car.expectedPrice)}</p>
          {car.expectedPrice && <p className="text-xs text-muted">EMI {formatINR(Math.round(emi(car.expectedPrice * 0.8, 10.5, 60)))}/mo</p>}
        </div>
        <button onClick={() => compose("TEST_DRIVE_FORM", `I'd like to test drive the ${car.title}.`)} className="h-11 rounded-full border border-foreground/15 px-4 text-sm max-[359px]:px-3">Test drive</button>
        <button onClick={() => compose("WEBSITE_FORM", `I'd like to reserve the ${car.title}. Please hold it for me and tell me the next steps.`)} className="h-11 rounded-full bg-foreground px-5 text-sm font-medium text-white max-[359px]:px-3.5">Reserve</button>
      </div>

      {toast && (
        <p role="status" className="fixed inset-x-4 bottom-[calc(9.25rem+env(safe-area-inset-bottom))] z-50 mx-auto w-fit rounded-full bg-foreground px-4 py-2 text-center text-sm text-white shadow-lg lg:bottom-8">
          {toast}
        </p>
      )}
    </div>
  );
}

function BuyBox({ car, onReserve, onTestDrive, onToast }: { car: CarDetail; onReserve: () => void; onTestDrive: () => void; onToast: (t: string) => void }) {
  const comparing = useCompare().includes(car.id);
  const alerted = usePriceAlerts().includes(car.id);
  const monthly = car.expectedPrice ? Math.round(emi(car.expectedPrice * 0.8, 10.5, 60)) : null;
  return (
    <section aria-label="Price and booking" className="rounded-[2rem] bg-white p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">{car.isNegotiable ? "Asking price · negotiable" : "Fixed price"}</p>
          <p className="text-3xl font-light tracking-tight">{formatPriceShort(car.expectedPrice)}</p>
        </div>
        {monthly && (
          <Link href={`/loans?price=${car.expectedPrice}&kind=USED`} className="text-right text-xs text-muted hover:text-foreground">
            EMI from<br /><span className="text-sm font-medium text-foreground">{formatINR(monthly)}/mo</span>
            <span className="mt-0.5 block font-medium text-accent-hover underline underline-offset-2">Get a loan for this car</span>
          </Link>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={onTestDrive} className="h-11 rounded-full border border-foreground/15 text-sm hover:border-foreground/40">Book test drive</button>
        <button onClick={onReserve} disabled={car.status === "BOOKED"} className="h-11 rounded-full bg-foreground text-sm font-medium text-white disabled:opacity-50">
          {car.status === "BOOKED" ? "Already booked" : "Reserve car"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Pill
          active={comparing}
          aria-pressed={comparing}
          onClick={() => {
            if (!toggleCompare(car.id)) onToast(`You can compare up to ${COMPARE_MAX} cars. Remove one first.`);
            else if (!comparing) onToast("Added to compare");
          }}
        >
          <GitCompareArrows className="h-4 w-4" aria-hidden /> {comparing ? "In compare" : "Compare"}
        </Pill>
        <Pill
          active={alerted}
          aria-pressed={alerted}
          onClick={() => {
            togglePriceAlert(car.id);
            onToast(alerted ? "Price alert removed" : "We'll flag this car if the price drops (saved in this browser)");
          }}
        >
          {alerted ? <BellRing className="h-4 w-4" aria-hidden /> : <Bell className="h-4 w-4" aria-hidden />} Price alert
        </Pill>
      </div>
      <p className="mt-3 text-xs text-muted">Reserving sends a hold request to the dealer. No payment is taken on Vahan Souq.</p>
    </section>
  );
}

type View = "studio" | "photo";

const VIEWS: { id: View; label: string; hint: string; icon: typeof Sparkles }[] = [
  { id: "studio", label: "Studio", hint: "Studio view with inspection points", icon: Sparkles },
  { id: "photo", label: "Photo", hint: "Real photo", icon: Camera },
];

/** Controls that act on the picture itself: switch studio/photo and open the inspection report. */
function StageToolbar({ view, onView, onReport }: { view: View; onView?: (v: View) => void; onReport?: () => void }) {
  if (!onView && !onReport) return null;
  const item = "flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors pointer-coarse:h-11 sm:w-9 sm:px-0 sm:pointer-coarse:w-11";
  return (
    <div className="mt-3 flex justify-center gap-2 sm:absolute sm:right-3 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 sm:flex-col">
      {onView && (
        <div role="radiogroup" aria-label="Picture" className="flex gap-1 rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-black/5 backdrop-blur sm:flex-col">
          {VIEWS.map(({ id, label, hint, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={view === id}
              aria-label={hint}
              title={hint}
              onClick={() => onView(id)}
              className={cn(item, view === id ? "bg-foreground text-white shadow" : "text-foreground/70 hover:bg-foreground/5 hover:text-foreground")}
            >
              <Icon className="h-4 w-4" aria-hidden />
              <span className="sm:sr-only">{label}</span>
            </button>
          ))}
        </div>
      )}
      {onReport && (
        <div className="flex rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-black/5 backdrop-blur">
          <button type="button" onClick={onReport} title="Inspection report (PDF)" className={cn(item, "text-foreground/70 hover:bg-foreground/5 hover:text-foreground")}>
            <FileText className="h-4 w-4" aria-hidden />
            <span className="sm:sr-only">Report</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Legend({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", toneBg[tone])} aria-hidden />
      {label}
    </span>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}

type Filter = "all" | "attention" | "issue";

function InspectionPanel({ car, spot, onSpot, onReport, onAsk }: { car: CarDetail; spot: string | null; onSpot: (c: string | null) => void; onReport: () => void; onAsk: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const ins = car.inspection;
  const sections = ins?.sections ?? [];
  const t = inspectionTotals(sections);
  const shown = sections.filter((s) => filter === "all" || (filter === "attention" ? s.attention > 0 : s.fail > 0));
  const tabs: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "Checks", n: t.checked },
    { id: "attention", label: "Watch", n: t.attention },
    { id: "issue", label: "Issues", n: t.fail },
  ];

  return (
    <div>
      <div className="flex gap-1 pl-3" role="tablist" aria-label="Filter inspection results">
        {tabs.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={filter === x.id}
            onClick={() => setFilter(x.id)}
            className={cn("flex items-center gap-1.5 rounded-t-[1.3rem] px-2.5 pb-3 pt-3 sm:gap-2 sm:px-4 text-[13px]", filter === x.id ? "bg-white" : "text-foreground/70 hover:text-foreground")}
          >
            {x.label}
            <span className={cn("grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs", filter === x.id ? "bg-foreground text-white" : "border border-foreground/15")}>{x.n}</span>
          </button>
        ))}
      </div>

      <div className={cn("space-y-4 rounded-[2rem] bg-white p-4 sm:p-5", filter === "all" && "rounded-tl-none")}>
        <div className="flex items-start justify-between gap-3 px-1">
          <div>
            <p className="text-2xl font-medium tracking-tight">
              {ins ? `#${ins.code.replace("VS-INS-", "")}` : "Not inspected"}
              <sup className="ml-1 align-super text-xs font-normal">{ins ? "Report" : ""}</sup>
            </p>
            <p className="text-xs text-muted">{ins ? `${date(ins.reviewedAt)} · Vahan Souq engineer` : "This car has no Vahan Souq inspection yet"}</p>
          </div>
          {ins ? (
            <Pill onClick={onReport}>Report</Pill>
          ) : (
            <Pill onClick={onAsk}>Request</Pill>
          )}
        </div>

        <CostCard car={car} />

        <section id="inspection" className="scroll-mt-28 rounded-[1.6rem] bg-background/60 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px]">What was checked</h2>
            {ins?.overallRating != null && (
              <span className="rounded-full bg-foreground px-2.5 py-1 text-xs text-white">{ins.overallRating}<span className="text-white/75">/5</span></span>
            )}
          </div>
          {ins ? (
            <>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Split pct={t.okPct} label="Passed" tone="ok" />
                <Split pct={t.attentionPct} label="Watch" tone="attention" />
                <Split pct={t.failPct} label="Issues" tone="issue" />
              </div>
              <ol className="mt-4 space-y-1">
                {shown.map((s) => {
                  const total = s.ok + s.attention + s.fail;
                  const pct = Math.round((s.ok / total) * 100);
                  const idx = sections.indexOf(s) + 1;
                  return (
                    <li key={s.code}>
                      <button
                        type="button"
                        onMouseEnter={() => onSpot(s.code)}
                        onMouseLeave={() => onSpot(null)}
                        onClick={() => onSpot(spot === s.code ? null : s.code)}
                        className={cn("grid w-full grid-cols-[28px_1fr_64px] items-center gap-3 sm:grid-cols-[28px_1fr_92px] rounded-2xl p-2 text-left transition-colors", spot === s.code ? "bg-white shadow-sm" : "hover:bg-white/70")}
                      >
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs">{idx}</span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium sm:truncate">{s.title}</span>
                          <span className="block text-xs text-muted">{s.ok}/{total} passed{s.attention ? ` · ${s.attention} to watch` : ""}{s.fail ? ` · ${s.fail} issue` : ""}</span>
                        </span>
                        <span>
                          <span className="flex items-baseline justify-end gap-1">
                            <span className="text-xl font-light">{pct}%</span>
                          </span>
                          <TickBar pct={pct} tone={sectionTone(s)} />
                        </span>
                      </button>
                    </li>
                  );
                })}
                {shown.length === 0 && <li className="py-6 text-center text-sm text-muted">Nothing here. Good news.</li>}
              </ol>
              {ins.remarks && (
                <p className="mt-3 rounded-2xl bg-white p-3 text-xs leading-relaxed text-foreground/80">
                  <span className="font-semibold text-foreground">Engineer’s note: </span>{ins.remarks}
                </p>
              )}
            </>
          ) : (
            <div className="mt-3 rounded-2xl bg-white p-4 text-sm">
              <p className="text-foreground/80">Want certainty before you pay? Ask the dealer to book a 260-point Vahan Souq inspection.</p>
              <button onClick={onAsk} className="mt-3 inline-flex items-center gap-1 font-semibold">Ask for an inspection <ArrowUpRight className="h-4 w-4" /></button>
            </div>
          )}
        </section>

        <section id="dealer" className="scroll-mt-28 flex items-start gap-3 rounded-[1.6rem] bg-background/60 p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white"><Store className="h-4 w-4" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Sold by</p>
            <p className="font-medium">{car.dealer.businessName}</p>
            {car.dealer.address && <p className="mt-0.5 text-xs text-muted">{car.dealer.address}{car.dealer.city ? `, ${car.dealer.city.name}` : ""}</p>}
          </div>
          <Link href={`/used-cars?dealerId=${car.dealer.id}`} aria-label="More cars from this dealer" className="grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 place-items-center rounded-full bg-white hover:bg-foreground hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}

function Split({ pct, label, tone }: { pct: number; label: string; tone: Tone }) {
  return (
    <div>
      <p className="text-sm">{pct}%</p>
      <p className="mb-2 text-xs text-muted">{label}</p>
      <TickBar pct={pct} tone={tone} />
    </div>
  );
}

function CostCard({ car }: { car: CarDetail }) {
  const [open, setOpen] = useState(false);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(10.5);
  const [months, setMonths] = useState(60);
  const price = car.expectedPrice;

  if (!price) {
    return (
      <section id="cost" className="scroll-mt-28 rounded-[1.6rem] bg-background/60 p-4 text-sm">
        <h2 className="text-[15px]">Price</h2>
        <p className="mt-2 text-muted">Price on request. Ask the dealer.</p>
      </section>
    );
  }

  const loan = Math.round(price * (1 - down / 100));
  const monthly = Math.round(emi(loan, rate, months));
  const payable = monthly * months + (price - loan);
  const chips = [
    `${formatPriceShort(price)} asking`,
    `${formatPriceShort(price - loan)} down (${down}%)`,
    `${formatPriceShort(loan)} loan`,
    `${rate}% · ${months / 12} yrs`,
    car.isNegotiable ? "Negotiable" : "Fixed price",
  ];

  return (
    <section id="cost" className="scroll-mt-28 rounded-[1.6rem] bg-background/60 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px]">Price & EMI</h2>
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Hide EMI options" : "Change EMI options"} className={cn("grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 place-items-center rounded-full transition-colors", open ? "bg-foreground text-white" : "bg-white hover:bg-foreground hover:text-white")}>
          <ArrowUpRight className={cn("h-4 w-4 transition-transform", open && "rotate-90")} />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <ul className="flex min-w-0 flex-col items-start gap-1.5">
          {chips.map((c) => <li key={c}><Chip className="bg-white/70">{c}</Chip></li>)}
        </ul>
        <Ring pct={((payable - price) / payable) * 100} size={140}>
          <div>
            <p className="text-xl font-light leading-none">{formatINR(monthly)}</p>
            <p className="mt-1 text-[11px] text-muted">per month</p>
          </div>
        </Ring>
      </div>
      {open && (
        <div className="mt-4 space-y-3 rounded-2xl bg-white p-3 text-xs">
          <Range label="Down payment" value={down} min={0} max={80} step={5} display={`${down}%`} onChange={setDown} />
          <Range label="Interest" value={rate} min={7} max={18} step={0.25} display={`${rate}% p.a.`} onChange={setRate} />
          <Range label="Tenure" value={months} min={12} max={84} step={12} display={`${months / 12} years`} onChange={setMonths} />
          <p className="text-xs text-muted">Total payable {formatINR(payable)}; the red arc is the interest share. Indicative only: the lender sets the final rate.</p>
        </div>
      )}
    </section>
  );
}

function Range({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (v: number) => void }) {
  const id = `emi-${label.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div>
      <div className="mb-1 flex justify-between">
        <label htmlFor={id}>{label}</label>
        <span className="text-muted">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--accent)] pointer-coarse:h-8" />
    </div>
  );
}
