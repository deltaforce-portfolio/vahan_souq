/**
 * Landing page, designed as an inspection document: § section rails, monospace labels, ruled lines,
 * an annotated car, the 260-checkpoint strip, a paint-depth drawing, a status line and a receipt with a stamp.
 * Server components (no client JS) except the plate and job-card forms. Uses the site's theme tokens throughout.
 */
import Link from "next/link";
import { ScrollArea } from "@/components/common/ui/scroll-area";
import { ArrowRight, ArrowUpRight, CalendarCheck, Check, ClipboardCheck, FileText, Link2, MessageCircle, ShieldCheck, UserRound, Wallet, type LucideIcon } from "lucide-react";
import { Photo } from "@/components/common/photo";
import { cutout, type CutoutKey } from "@/lib/config/cutouts";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { SoonPill } from "@/components/coming-soon/soon-pill";
import { CHECKPOINTS, FAQS, IQ_FEE, MODULES, SAMPLE_FLAGS, SAMPLE_PAINT, SELLER_ROWS, SERVICES_INDEX, TRACK } from "./content";
import { CallBackForm } from "./call-back-form";
import { PlateStart } from "./plate";
import { REPORT_MODULES, countResults } from "../sample-report/content";

export const display = "text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl";
export const mono = "font-mono text-xs uppercase tracking-[0.2em]";

/** Section opener: a ruled line with a § number on the left rail and the title beside it. */
export function SectionHead({ n, label, title, children, onDark }: { n: string; label: string; title: React.ReactNode; children?: React.ReactNode; onDark?: boolean }) {
  return (
    <div className={cn("grid gap-4 border-t pt-5 lg:grid-cols-[15rem_1fr]", onDark ? "border-white/15" : "border-foreground/15")}>
      <p className={cn(mono, onDark ? "text-white/50" : "text-muted")}>
        § {n} <span className="mx-1 opacity-50">/</span> {label}
      </p>
      <div>
        <h2 className={display}>{title}</h2>
        {children && <p className={cn("mt-5 max-w-2xl text-lg", onDark ? "text-white/65" : "text-muted")}>{children}</p>}
      </div>
    </div>
  );
}

/* ───────────────────────────── hero ───────────────────────────── */

/**
 * Phone version of the module list: pick a row, or its number on the car, to see what is checked there.
 * Native radios, so it works by touch and keyboard without client JS; globals.css lights up the matching spot.
 */
function ModulePicker() {
  return (
    <fieldset className="relative mx-2 mb-2 min-w-0 rounded-[1.75rem] bg-surface px-4 pb-2 pt-4 sm:hidden">
      <legend className="sr-only">Areas covered by the inspection</legend>
      <p className="pb-2 text-[13px] text-muted">Tap a number to see what we check there.</p>
      {MODULES.map((m, i) => (
        <label
          key={m.title}
          className="group relative flex cursor-pointer gap-3 border-t border-foreground/10 py-2.5 has-[:focus-visible]:rounded-lg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
        >
          <input type="radio" name="fig-1-module" id={`fig-1-${i + 1}`} defaultChecked={i === 0} className="sr-only" />
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-foreground/25 font-mono text-xs font-bold transition-colors group-has-[:checked]:border-accent group-has-[:checked]:bg-accent group-has-[:checked]:text-[#fff]"
            aria-hidden
          >
            {i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex min-h-7 items-center text-[15px] font-medium leading-snug">{m.title}</span>
            <span className="invisible grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 group-has-[:checked]:visible group-has-[:checked]:grid-rows-[1fr] motion-reduce:transition-none">
              <span className="overflow-hidden text-sm leading-snug text-muted">
                <span className="block pb-1.5 pt-0.5">{m.body}</span>
              </span>
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function LandingHero() {
  const spots = MODULES.map((m, i) => ({ ...m, n: i + 1 })).filter((m) => m.spot);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-2">
      <div className="grid gap-10 pb-10 pt-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16 lg:pt-14">
        <div>
          <h1 className="text-[clamp(2.4rem,12.3vw,3rem)] sm:text-[clamp(3rem,8.2vw,7.4rem)] font-medium leading-[0.92] tracking-[-0.055em]">
            <span className="font-mono font-bold tracking-[-0.06em] text-accent">{CHECKPOINTS}</span> checks
            <br />
            between you
            <br />
            and a bad car.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/70">
            A Vahan Souq engineer inspects the car before you pay for it: new cars at the showroom or stockyard, used cars wherever the seller has them. You get the full
            report. {ALL_SERVICES_LIVE ? "Then buy, sell, finance and insure here too." : "Buying, selling, loans and insurance are coming soon."}
          </p>
        </div>
        <div className="rounded-[1.75rem] bg-surface p-5 sm:p-6">
          <p className={cn(mono, "mb-4 text-muted")}>Start with the number plate</p>
          <PlateStart />
        </div>
      </div>

      {/* annotated car: a technical drawing of where the engineer looks */}
      <div className="grid-paper relative overflow-hidden rounded-[2.25rem] bg-panel">
        <div className="grid lg:grid-cols-[1fr_19rem]">
          <div className="fig-1-car relative px-2 pb-5 pt-10 sm:px-10 sm:pb-6 lg:pb-10">
            <span className={"absolute left-5 top-5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted max-[359px]:tracking-[0.06em] sm:left-10 sm:text-xs sm:tracking-[0.2em]"}>Fig. 1 · Where the engineer looks</span>
            <div className="relative mx-auto mt-4 max-w-3xl">
              <Photo {...cutout("creta")} alt="SUV marked with the areas covered by the inspection" loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 768px, 95vw" className="animate-car-in block h-auto w-full drop-shadow-[0_30px_24px_rgba(0,0,0,0.25)]" />
              {spots.map(({ n, title, spot }) => (
                <span key={n} className="absolute hidden -translate-x-1/2 -translate-y-1/2 sm:block" style={{ left: `${spot![0]}%`, top: `${spot![1]}%` }} aria-hidden>
                  <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 motion-reduce:hidden" />
                  <span className="relative grid h-7 w-7 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white ring-4 ring-white/50 sm:h-8 sm:w-8" title={title}>
                    {n}
                  </span>
                </span>
              ))}
              {spots.map(({ n, spot }) => (
                <label
                  key={n}
                  htmlFor={`fig-1-${n}`}
                  className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center sm:hidden"
                  style={{ left: `${spot![0]}%`, top: `${spot![1]}%` }}
                >
                  <span data-spot={n} className="grid h-7 w-7 place-items-center rounded-full bg-[#fff] font-mono text-xs font-bold text-[#111] shadow-md transition-[scale,background-color,color] duration-200" aria-hidden>
                    {n}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <ModulePicker />
          <ol className="hidden border-t border-foreground/10 sm:grid sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:border-t-0">
            {MODULES.map((m, i) => (
              <li key={m.title} className="flex items-baseline gap-3 border-b border-foreground/10 px-8 py-3 last:border-b-0 lg:px-6">
                <span className={cn("font-mono text-xs font-bold", m.spot ? "text-accent" : "text-muted")}>{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm font-medium">
                  {m.title}
                  {!m.spot && <span className="block text-xs font-normal text-muted">Out on the road, not on the stand</span>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 260 strip ───────────────────────── */

const flagFill = { warn: "bg-amber-400", fail: "bg-accent" } as const;

/** One bar per checkpoint, coloured by its sample result. */
function Bars({ from, to, className }: { from: number; to: number; className: string }) {
  return Array.from({ length: to - from + 1 }, (_, i) => {
    const flag = SAMPLE_FLAGS[from + i];
    return <span key={i} className={cn("rounded-[2px]", className, flag ? flagFill[flag] : "bg-foreground/80")} />;
  });
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Phone version of the strip: a sample result card, totals first, then each module with its own bars. */
function ChecklistCard() {
  const total = countResults();
  const tally = [
    { label: "Pass", n: total.pass, fill: "bg-foreground/80" },
    { label: "Warning", n: total.attention, fill: flagFill.warn },
    { label: "Fail", n: total.fail, fill: flagFill.fail },
  ];
  return (
    <div className="mt-8 rounded-[1.75rem] bg-surface p-5 sm:hidden">
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">Sample result, for illustration</p>
      <dl className="mt-4 grid grid-cols-[1.2fr_1.1fr_0.8fr] divide-x divide-foreground/15 border-b border-foreground/15 pb-4">
        {tally.map((t) => (
          <div key={t.label} className="flex flex-col-reverse gap-1 pl-3 first:pl-0 min-[360px]:pl-4">
            <dt className="flex items-center gap-1.5 text-[13px] text-muted">
              <span className={cn("h-3 w-1.5 rounded-[1px]", t.fill)} aria-hidden />
              {t.label}
            </dt>
            <dd className="font-mono text-4xl font-bold leading-none tracking-[-0.06em]">{t.n}</dd>
          </div>
        ))}
      </dl>
      <ol className="divide-y divide-foreground/10">
        {REPORT_MODULES.map((m, i) => {
          const t = countResults(m.from, m.to);
          const flags = [t.fail > 0 && plural(t.fail, "fail"), t.attention > 0 && plural(t.attention, "warning")].filter(Boolean).join(", ");
          return (
            <li key={m.title} className="py-3">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-accent" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug">{m.title}</span>
                <span className={cn("shrink-0 text-[13px]", flags ? "font-semibold" : "text-muted")}>{flags || `All ${t.checked} pass`}</span>
              </div>
              <div className="mt-2 grid grid-cols-[repeat(35,minmax(0,1fr))] gap-[2px]" aria-hidden>
                <Bars from={m.from} to={m.to} className="h-3.5" />
              </div>
            </li>
          );
        })}
      </ol>
      <Link href="/sample-report" className="mt-2 flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background">
        See a sample report <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}

export function CheckpointStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20">
      <SectionHead n="01" label="The checklist" title={<>Every line is one checkpoint. <span className="text-muted">All {CHECKPOINTS} of them.</span></>}>
        Each checkpoint is marked pass, warning or fail on the engineer&apos;s mobile checklist, with live photos and video as evidence. Nothing is skipped to save time.
      </SectionHead>
      <ChecklistCard />
      <figure className="mt-10 hidden sm:block lg:ml-[15rem]">
        <div className="grid gap-[3px] sm:grid-cols-[repeat(52,minmax(0,1fr))]" role="img" aria-label={`Sample result: ${CHECKPOINTS} checkpoints, most passed, a few marked warning or fail`}>
          <Bars from={1} to={CHECKPOINTS} className="h-9" />
        </div>
        <div className={cn(mono, "mt-3 flex justify-between text-muted")}>
          <span>001</span>
          <span>130</span>
          <span>{CHECKPOINTS}</span>
        </div>
        <figcaption className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-2"><span className="h-3 w-1.5 rounded-[1px] bg-foreground/80" />Pass</span>
          <span className="inline-flex items-center gap-2"><span className="h-3 w-1.5 rounded-[1px] bg-amber-400" />Warning</span>
          <span className="inline-flex items-center gap-2"><span className="h-3 w-1.5 rounded-[1px] bg-accent" />Fail</span>
          <span className="font-mono text-xs uppercase tracking-[0.16em]">Sample result, for illustration</span>
        </figcaption>
      </figure>
    </section>
  );
}

/* ───────────────────────── services index ───────────────────────── */

/** Which car stands on a tile, and how the tile is set. Services not listed get a plain tile. */
const TILES: Record<string, { car?: CutoutKey; tone?: "ink" | "stage"; wide?: boolean }> = {
  "PDI-N": { car: "verna" },
  "PDI-U": { car: "swift", tone: "ink" },
  MKT: { car: "xuv700", tone: "stage", wide: true },
};

/** The services as tappable tiles: two columns at every width, with the marketplace across both. */
export function ServicesIndex() {
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="02" label="Index" title="What you can do here" />
      <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:ml-[15rem] lg:mt-10">
        {SERVICES_INDEX.map((s) => {
          const { car, tone, wide } = TILES[s.code] ?? {};
          const ink = tone === "ink";
          return (
            <li key={s.code} id={s.id} className={cn("scroll-mt-28", wide && "col-span-2")}>
              <Link
                href={s.cta.href}
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] p-4 transition-transform duration-200 motion-safe:active:scale-[0.98] sm:rounded-[2rem] sm:p-6",
                  ink ? "theme-island bg-foreground text-white" : tone === "stage" ? "grid-paper bg-panel" : "bg-surface",
                  wide ? "min-h-80" : car && "sm:min-h-80",
                )}
              >
                <span className={cn("font-mono text-xs font-bold", ink ? "text-white/70" : tone === "stage" ? "text-foreground" : "text-accent")}>{s.code}</span>
                <span className={cn("mt-3", wide && "sm:max-w-[50%]")}>
                  <span className={cn("block font-medium tracking-[-0.02em]", wide ? "text-[1.7rem] leading-[1.1] sm:text-4xl" : "text-xl leading-tight sm:text-[1.7rem]")}>{s.title}</span>
                  <span className={cn("mt-1 block text-[13px] sm:text-sm", ink ? "text-white/60" : "text-muted")}>{s.who}</span>
                </span>
                <span className={cn("mt-3 text-[13px] leading-snug sm:text-sm", ink ? "text-white/80" : "text-foreground/75", wide && "max-w-sm sm:max-w-[45%]")}>{s.get}</span>
                {car && (
                  <Photo
                    {...cutout(car)}
                    alt=""
                    sizes={wide ? "(min-width: 640px) 40vw, 320px" : "(min-width: 640px) 208px, 45vw"}
                    className={cn(
                      "pointer-events-none transition-transform duration-500 motion-safe:group-hover:scale-[1.03]",
                      wide
                        ? "absolute bottom-3 right-2 w-[56%] max-w-80 sm:bottom-6 sm:right-4 sm:w-[48%] sm:max-w-none"
                        : "mt-4 w-full sm:absolute sm:bottom-4 sm:right-3 sm:mt-0 sm:w-[55%] sm:max-w-52",
                    )}
                  />
                )}
                <span className="relative mt-auto inline-flex items-center gap-2 pt-4 font-mono text-xs font-semibold uppercase tracking-[0.16em]">
                  {s.cta.label}
                  <span
                    className={cn(
                      "grid h-9 w-9 place-items-center rounded-full transition-colors",
                      car ? "bg-accent text-white" : "bg-foreground text-background group-hover:bg-accent group-hover:text-white",
                    )}
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────────────────────── paint depth ───────────────────────── */

/** Top view of a car, drawn as a blueprint. */
function TopView() {
  return (
    <svg viewBox="0 0 200 400" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      {/* wheels */}
      {[
        [38, 78],
        [150, 78],
        [38, 290],
        [150, 290],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="40" rx="3" strokeOpacity="0.5" />
      ))}
      {/* body */}
      <rect x="48" y="22" width="104" height="356" rx="42" />
      {/* bonnet seam, windscreen, roof, rear glass, boot seam */}
      <path d="M56 118 Q100 104 144 118" strokeOpacity="0.6" />
      <path d="M60 128 Q100 112 140 128 L134 168 Q100 160 66 168 Z" strokeOpacity="0.8" />
      <rect x="66" y="172" width="68" height="104" rx="8" strokeOpacity="0.6" strokeDasharray="3 3" />
      <path d="M66 280 Q100 288 134 280 L140 312 Q100 324 60 312 Z" strokeOpacity="0.8" />
      <path d="M56 326 Q100 338 144 326" strokeOpacity="0.6" />
      {/* door seams */}
      <path d="M48 170 H60 M48 226 H60 M48 282 H60 M140 170 H152 M140 226 H152 M140 282 H152" strokeOpacity="0.6" />
      {/* mirrors */}
      <path d="M48 162 l-12 -4 v10 z M152 162 l12 -4 v10 z" strokeOpacity="0.7" />
      {/* centre line */}
      <path d="M100 8 V392" strokeOpacity="0.15" strokeDasharray="2 4" />
    </svg>
  );
}

export function PaintDepth() {
  const median = 116;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24">
      <div className="theme-island overflow-hidden rounded-[2.25rem] bg-foreground text-white">
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-14">
          <div className="flex flex-col">
            <p className={cn(mono, "text-white/50")}>§ 03 <span className="mx-1 opacity-50">/</span> Exterior module</p>
            <h2 className={cn(display, "mt-4")}>Paint doesn&apos;t lie. A gauge reads it panel by panel.</h2>
            <p className="mt-5 max-w-md text-lg text-white/65">
              The engineer measures paint thickness on every panel. A panel that reads well above the rest of the car has usually been repainted, often after an accident. You see
              every reading in the report.
            </p>
            <dl className="mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 pt-px">
              <div className="bg-foreground p-4 pt-5">
                <dt className={cn(mono, "text-white/50")}>Typical panel</dt>
                <dd className="mt-1 font-mono text-2xl font-bold">~{median} µm</dd>
              </div>
              <div className="bg-foreground p-4 pt-5">
                <dt className={cn(mono, "text-white/50")}>Flagged panel</dt>
                <dd className="mt-1 font-mono text-2xl font-bold text-accent">264 µm</dd>
              </div>
            </dl>
            <p className={cn(mono, "mt-3 text-white/60")}>Sample readings, for illustration</p>
          </div>

          <figure className="grid-paper-dark relative mx-auto aspect-[4/5] w-full max-w-md rounded-[1.5rem] border border-white/10">
            <div className="absolute inset-y-[6%] left-1/2 w-[46%] -translate-x-1/2 text-white/70">
              <TopView />
            </div>
            {SAMPLE_PAINT.map((p) => {
              const flagged = p.um > median * 1.6;
              return (
                <div key={p.panel} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                  <div className={cn("whitespace-nowrap rounded-md px-2 py-1 text-center font-mono leading-tight", flagged ? "bg-accent text-white" : "bg-white/10 text-white backdrop-blur-sm")}>
                    <span className="block text-[10px] uppercase tracking-[0.12em]">{p.panel}</span>
                    <span className="block text-sm font-bold">{p.um} µm</span>
                  </div>
                </div>
              );
            })}
            <figcaption className={cn(mono, "absolute bottom-3 left-4 text-white/60")}>Fig. 2 · Top view</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── status line ───────────────────────── */

/** Placeholder text line in the step drawings. */
const Stroke = ({ className }: { className: string }) => <span className={cn("block h-2 rounded-full bg-foreground/15", className)} />;

/** Each step's icon (phones) and small drawing (tablet and up), by status code. Drawings are decorative. */
const STEP_ART: Record<string, { icon: LucideIcon; art: React.ReactNode }> = {
  BOOKED: {
    icon: CalendarCheck,
    art: (
      <span className="grid w-44 grid-cols-7 gap-1.5">
        {Array.from({ length: 21 }, (_, i) => <span key={i} className={cn("aspect-square rounded-[5px]", i === 11 ? "bg-accent ring-4 ring-accent/20" : "bg-foreground/10")} />)}
      </span>
    ),
  },
  PAID: {
    icon: Wallet,
    art: (
      <span className="flex flex-wrap gap-1.5 text-[13px] font-medium">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-background"><Check className="h-3.5 w-3.5" /> UPI</span>
        <span className="rounded-full border border-foreground/20 px-3 py-1.5">Cards</span>
        <span className="rounded-full border border-foreground/20 px-3 py-1.5">Netbanking</span>
      </span>
    ),
  },
  ASSIGNED: {
    icon: UserRound,
    art: (
      <span className="flex w-full max-w-60 items-center gap-3 rounded-2xl bg-background p-3">
        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground text-background">
          <UserRound className="h-5 w-5" />
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-success" />
        </span>
        <span className="flex-1 space-y-2"><Stroke className="w-4/5" /><Stroke className="w-1/2" /></span>
      </span>
    ),
  },
  "ON SITE": {
    icon: ClipboardCheck,
    art: <span className="grid w-full max-w-72 grid-cols-[repeat(26,minmax(0,1fr))] gap-[3px]"><Bars from={79} to={156} className="h-5" /></span>,
  },
  QC: {
    icon: ShieldCheck,
    art: (
      <span className="w-full max-w-60 space-y-2.5">
        {["w-4/5", "w-3/5", "w-2/3"].map((w) => (
          <span key={w} className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-foreground text-background"><Check className="h-3 w-3" strokeWidth={3} /></span>
            <Stroke className={w} />
          </span>
        ))}
      </span>
    ),
  },
  RELEASED: {
    icon: FileText,
    art: (
      <span className="flex gap-2 text-[13px] font-medium">
        <span className="flex h-20 w-20 flex-col justify-between rounded-2xl bg-accent p-3 text-white"><FileText className="h-5 w-5" /> PDF</span>
        <span className="flex h-20 w-24 flex-col justify-between rounded-2xl bg-white/15 p-3"><Link2 className="h-5 w-5" /> Web link</span>
      </span>
    ),
  },
};

/** How a booking runs: an icon timeline on phones, a panel of drawn steps from tablet up (2 across, then 3). */
export function StatusLine() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="04" label="Booking" title={<>From booking to report, <span className="inline-block text-muted">one status line.</span></>}>
        You can follow every step from your dashboard, and WhatsApp tells you when the important ones happen.
      </SectionHead>
      <ol className="mt-8 grid grid-cols-1 overflow-hidden rounded-[1.75rem] bg-surface px-4 py-5 sm:grid-cols-2 sm:gap-px sm:rounded-[2.25rem] sm:bg-foreground/10 sm:p-0 lg:ml-[15rem] lg:mt-10 lg:grid-cols-3">
        {TRACK.map((t, i) => {
          const last = i === TRACK.length - 1;
          const { icon: Icon, art } = STEP_ART[t.code];
          return (
            <li key={t.code} className={cn("relative flex gap-4 sm:flex-col sm:gap-0 sm:p-6", last ? "step-ink sm:bg-foreground sm:text-white" : "pb-6 sm:bg-surface")}>
              {!last && <span className="absolute bottom-0 left-[21px] top-11 w-0.5 bg-foreground/15 sm:hidden" aria-hidden />}
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full sm:hidden", last ? "bg-accent text-white" : "bg-background")} aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <span className="hidden h-28 items-center sm:order-2 sm:flex" aria-hidden>{art}</span>
              <div className="min-w-0 flex-1 sm:contents">
                <div className="flex min-h-5 items-center justify-between gap-2 sm:order-1">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
                    <span className={last ? "text-accent sm:text-white/60" : "text-accent"}>{i + 1}</span> {t.code}
                  </p>
                  {t.whatsapp && (
                    <span className={cn("inline-flex shrink-0 items-center gap-1 text-xs font-medium text-success", last && "sm:text-[#4ade80]")}>
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden /> <span className="sr-only">Update on </span>WhatsApp
                    </span>
                  )}
                </div>
                <div className="sm:order-3">
                  <h3 className="mt-1 text-lg font-medium leading-snug tracking-[-0.01em] sm:mt-0 sm:text-xl">{t.title}</h3>
                  <p className={cn("mt-1 text-sm leading-snug text-muted", last && "sm:text-white/70")}>{t.body}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ───────────────────────── IQ Certified receipt ───────────────────────── */

function ReceiptLine({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-baseline gap-2 py-1.5", strong && "text-base font-bold")}>
      <span>{label}</span>
      <span className="mb-1 flex-1 border-b border-dotted border-foreground/30" aria-hidden />
      <span>{value}</span>
    </div>
  );
}

export function IqCertified() {
  return (
    <section id="iq-certified" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="05" label={ALL_SERVICES_LIVE ? "IQ Certified" : "Coming soon"} title="A badge buyers can open and read.">
        {ALL_SERVICES_LIVE
          ? "Sellers and dealers can have a car inspected before it is listed. Once our team approves the 260-point report, the car carries the IQ CERTIFIED badge on the marketplace, and the report is one tap away for every buyer."
          : "IQ Certification opens with our marketplace, after launch. Sellers and dealers will have a car inspected before it is listed. Once our team approves the 260-point report, the car carries the IQ CERTIFIED badge and every buyer can read the report."}
      </SectionHead>

      <div className="mt-12 grid gap-10 lg:ml-[15rem] lg:grid-cols-[1fr_1fr] lg:items-center">
        <div className="relative mx-auto w-full max-w-sm">
          <div className="receipt-edge bg-surface px-6 pb-10 pt-6 font-mono text-[13px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
            <p className="text-center text-xs font-bold uppercase tracking-[0.3em]">Vahan Souq</p>
            <p className="mt-1 text-center text-xs uppercase tracking-[0.2em] text-muted">Certification · per car</p>
            <div className="my-4 border-t border-dashed border-foreground/30" />
            <ReceiptLine label="260-point inspection" value="incl." />
            <ReceiptLine label="Photos + walkaround" value="incl." />
            <ReceiptLine label="Quality review" value="incl." />
            <ReceiptLine label="Report on listing" value="incl." />
            <ReceiptLine label="Badge" value="IQ CERTIFIED" />
            <div className="my-4 border-t border-dashed border-foreground/30" />
            <ReceiptLine label="Fee" value={`${IQ_FEE}.00`} strong />
            <ReceiptLine label="GST" value="as applicable" />
            <p className="mt-4 pr-20 text-xs text-muted">Pay by UPI, card or netbanking. Dealers can also pay from wallet credits.</p>
          </div>
          {/* rubber stamp */}
          <div className="stamp pointer-events-none absolute right-0 -bottom-6 grid h-28 w-28 rotate-[-14deg] place-items-center rounded-full border-[3px] border-accent text-center text-accent sm:-right-10" aria-hidden>
            <div className="grid h-[92px] w-[92px] place-items-center rounded-full border border-accent">
              <span className="font-mono text-[10px] font-bold uppercase leading-tight tracking-[0.12em]">
                IQ
                <br />
                <span className="text-[13px] tracking-[0.06em]">Certified</span>
                <br />
                {CHECKPOINTS} pts
              </span>
            </div>
          </div>
        </div>

        <div>
          <p className="font-mono text-[clamp(3.5rem,8vw,6rem)] font-bold leading-none tracking-[-0.06em]">{IQ_FEE}</p>
          <p className="mt-2 text-muted">per car, plus GST</p>
          <div className="mt-8 flex flex-col gap-3 whitespace-nowrap sm:flex-row sm:flex-wrap">
            {ALL_SERVICES_LIVE ? (
              <>
                <Link href="/?service=IQ_CERTIFICATION#call-back" className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
                  Certify my car
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15"><ArrowRight className="h-5 w-5" aria-hidden /></span>
                </Link>
                <Link href="/used-cars?certified=true" className="inline-flex h-14 items-center justify-center rounded-full border border-foreground/20 px-6 font-semibold transition-colors hover:border-foreground">
                  See certified cars
                </Link>
              </>
            ) : (
              <SoonPill />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── sellers vs dealers ───────────────────────── */

const SELLER_KINDS = [
  { key: "owner", label: "Car owner", cta: "Sell my car", href: "/sell", cars: ["swift"], on: "group-has-[#sell-as-owner:checked]:block" },
  { key: "dealer", label: "Used-car dealer", cta: "Become a dealer", href: "/become-dealer", cars: ["i20", "verna", "xuv700"], on: "group-has-[#sell-as-dealer:checked]:block" },
] as const;

/** Phone version of the comparison: choose who is selling and see only that side. Native radios, no client JS. */
function SellerPicker() {
  return (
    <div className="group mt-8 rounded-[1.75rem] bg-surface p-2 sm:hidden">
      <fieldset className="relative flex min-w-0 gap-1 rounded-full bg-background p-1">
        <legend className="sr-only">I am selling as</legend>
        {SELLER_KINDS.map((k, i) => (
          <label
            key={k.key}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-2 text-center text-sm font-semibold text-muted transition-colors has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
          >
            <input type="radio" name="sell-as" id={`sell-as-${k.key}`} defaultChecked={i === 0} className="sr-only" />
            {k.label}
          </label>
        ))}
      </fieldset>
      {SELLER_KINDS.map((k) => (
        <div key={k.key} className={cn("hidden", k.on)}>
          <div className="grid-paper relative mt-2 h-36 overflow-hidden rounded-[1.4rem] bg-panel" aria-hidden>
            {k.cars.map((car, i) => (
              <Photo
                key={car}
                {...cutout(car)}
                alt=""
                sizes="224px"
                className={cn(
                  "absolute drop-shadow-[0_12px_10px_rgba(0,0,0,0.25)]",
                  k.cars.length === 1 ? "bottom-2 left-1/2 w-[58%] max-w-56 -translate-x-1/2" : ["bottom-7 left-[1%] w-[42%] max-w-44", "bottom-7 right-[1%] w-[42%] max-w-44", "bottom-2 left-1/2 w-[50%] max-w-52 -translate-x-1/2"][i],
                )}
              />
            ))}
          </div>
          <dl className="divide-y divide-foreground/10 px-3 pt-2">
            {SELLER_ROWS.map((row) => (
              <div key={row.label} className="py-3">
                <dt className="text-[13px] text-muted">{row.label}</dt>
                <dd className="mt-0.5 text-[15px] font-medium leading-snug">{row[k.key]}</dd>
              </div>
            ))}
          </dl>
          {ALL_SERVICES_LIVE ? (
            <Link href={k.href} className="mt-2 flex h-14 items-center justify-between rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
              {k.cta}
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15" aria-hidden><ArrowRight className="h-5 w-5" /></span>
            </Link>
          ) : (
            <SoonPill className="mt-2 w-full" />
          )}
        </div>
      ))}
    </div>
  );
}

export function Sellers() {
  return (
    <section id="sell" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="06" label={ALL_SERVICES_LIVE ? "Selling" : "Coming soon"} title="One car or a whole showroom.">
        {!ALL_SERVICES_LIVE && "Selling opens after our launch. This is how it will work for owners and dealers."}
      </SectionHead>
      <SellerPicker />
      <ScrollArea label="Car owner and dealer compared" className="mt-10 hidden sm:block lg:ml-[15rem]">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-foreground">
              <th scope="col" className="w-[24%] py-3 pr-4 align-bottom"><span className={cn(mono, "text-muted")}>Compare</span></th>
              <th scope="col" className="py-3 pr-4 align-bottom text-xl font-medium tracking-[-0.02em]">Car owner</th>
              <th scope="col" className="py-3 align-bottom text-xl font-medium tracking-[-0.02em]">Used-car dealer</th>
            </tr>
          </thead>
          <tbody>
            {SELLER_ROWS.map((r) => (
              <tr key={r.label} className="border-b border-foreground/15">
                <th scope="row" className={cn(mono, "py-4 pr-4 align-top font-normal text-muted")}>{r.label}</th>
                <td className="py-4 pr-4 align-top">{r.owner}</td>
                <td className="py-4 align-top">{r.dealer}</td>
              </tr>
            ))}
          </tbody>
          {ALL_SERVICES_LIVE && (
            <tfoot>
              <tr>
                <td />
                <td className="pr-4 pt-6">
                  <Link href="/sell" className="inline-flex items-center gap-2 font-semibold hover:text-accent pointer-coarse:py-3">Sell my car <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
                </td>
                <td className="pt-6">
                  <Link href="/become-dealer" className="inline-flex items-center gap-2 font-semibold hover:text-accent pointer-coarse:py-3">Become a dealer <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </ScrollArea>
    </section>
  );
}

/* ───────────────────────── booking ───────────────────────── */

/** The two ways in, side by side: book a slot online, or leave a number for a call back. */
export function Booking() {
  return (
    <section id="book" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="07" label="Get started" title={<>Pick your own slot. <span className="inline-block text-muted">Or ask for a call.</span></>} />
      <div className="mt-8 grid grid-cols-1 gap-2 rounded-[2rem] bg-surface p-2 sm:rounded-[2.25rem] lg:mt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <Link
          href="/book"
          className="theme-island grid-paper-dark group relative flex min-h-64 flex-col overflow-hidden rounded-[1.5rem] bg-foreground p-5 text-white sm:rounded-[1.75rem] sm:p-8 lg:min-h-full"
        >
          <span className={cn(mono, "text-white/60")}>Book online</span>
          <span className="mt-3 block max-w-[13ch] text-[1.7rem] font-medium leading-[1.08] tracking-[-0.03em] sm:text-4xl">Choose the date and time yourself.</span>
          <span className="mt-3 block max-w-[34ch] text-sm leading-relaxed text-white/75 max-sm:max-w-[25ch] sm:max-lg:max-w-[38%]">260-point PDI for a new or used car. Pay online by UPI, cards or netbanking.</span>
          <Photo
            {...cutout("seltos")}
            alt=""
            sizes="(min-width: 640px) 384px, 288px"
            className="pointer-events-none absolute -right-8 bottom-3 w-[56%] max-w-72 max-[359px]:w-[42%] transition-transform duration-500 motion-safe:group-hover:scale-[1.03] sm:bottom-6 sm:right-6 sm:w-[46%] sm:max-w-sm lg:static lg:my-auto lg:w-full lg:max-w-none lg:py-6"
          />
          <span className="relative mt-auto inline-flex items-center gap-3 self-start rounded-full bg-accent py-1.5 pl-5 pr-1.5 font-semibold text-white transition-colors group-hover:bg-accent-hover max-lg:mt-6 lg:w-full lg:justify-between lg:pl-6">
            Book a PDI
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 sm:h-11 sm:w-11"><ArrowRight className="h-5 w-5" aria-hidden /></span>
          </span>
        </Link>
        <div id="call-back" className="min-w-0 scroll-mt-24 px-3 pb-4 pt-5 sm:p-7 lg:p-8">
          <CallBackForm />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ as notes ───────────────────────── */

export function Notes() {
  return (
    <section id="faq" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="08" label="Notes" title="Questions people ask us." />
      <div className="mt-10 lg:ml-[15rem]">
        {FAQS.map((f, i) => (
          <details key={f.q} className="group border-t border-foreground/15 last:border-b [&_summary::-webkit-details-marker]:hidden">
            <summary className="grid cursor-pointer list-none grid-cols-[3.5rem_1fr_auto] items-baseline gap-2 py-5">
              <span className="font-mono text-xs text-muted">Q.{String(i + 1).padStart(2, "0")}</span>
              <span className="text-lg font-medium transition-colors group-hover:text-accent">{f.q}</span>
              <span className="font-mono text-xl leading-none text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="-mt-1 max-w-2xl pb-6 pl-[4rem] text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
