/**
 * Landing page, designed as an inspection document: § section rails, monospace labels, ruled lines,
 * an annotated car, the 260-checkpoint strip, a paint-depth drawing, a status line and a receipt with a stamp.
 * Server components (no client JS) except the plate and job-card forms. Uses the site's theme tokens throughout.
 */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/format";
import { CHECKPOINTS, FAQS, IQ_FEE, MODULES, SAMPLE_FLAGS, SAMPLE_PAINT, SELLER_ROWS, SERVICES_INDEX, TRACK } from "./content";
import { PlateStart } from "./plate";

export const display = "text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl";
export const mono = "font-mono text-[11px] uppercase tracking-[0.2em]";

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

export function LandingHero() {
  const spots = MODULES.map((m, i) => ({ ...m, n: i + 1 })).filter((m) => m.spot);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-2">
      {/* document header strip */}
      <div className={cn(mono, "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-3 text-muted")}>
        <span>Form VS / PDI-{CHECKPOINTS}</span>
        <span className="hidden sm:inline">Pre-Delivery Inspection · New &amp; used cars</span>
        <span>India</span>
      </div>

      <div className="grid gap-10 pb-10 pt-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16 lg:pt-14">
        <div>
          <h1 className="text-[clamp(3rem,8.2vw,7.4rem)] font-medium leading-[0.92] tracking-[-0.055em]">
            <span className="font-mono font-bold tracking-[-0.06em] text-accent">{CHECKPOINTS}</span> checks
            <br />
            between you
            <br />
            and a bad car.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/70">
            A Vahan Souq engineer inspects the car before you pay for it: new cars at the showroom or stockyard, used cars wherever the seller has them. You get the full
            report. Then buy, sell, finance and insure here too.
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
          <div className="relative px-4 pb-6 pt-10 sm:px-10 lg:pb-10">
            <span className={cn(mono, "absolute left-6 top-5 text-muted sm:left-10")}>Fig. 1 · Where the engineer looks</span>
            <div className="relative mx-auto mt-4 max-w-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- static cut-out; same pattern as the marketplace hero */}
              <img src={asset("/cars/cutout/creta.webp")} alt="SUV marked with the areas covered by the inspection" fetchPriority="high" width={1100} height={625} className="animate-car-in block h-auto w-full drop-shadow-[0_30px_24px_rgba(0,0,0,0.25)]" />
              {spots.map(({ n, title, spot }) => (
                <span key={n} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${spot![0]}%`, top: `${spot![1]}%` }} aria-hidden>
                  <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 motion-reduce:hidden" />
                  <span className="relative grid h-7 w-7 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-white ring-4 ring-white/50 sm:h-8 sm:w-8" title={title}>
                    {n}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <ol className="grid grid-cols-1 border-t border-foreground/10 sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:border-t-0">
            {MODULES.map((m, i) => (
              <li key={m.title} className="flex items-baseline gap-3 border-b border-foreground/10 px-6 py-3 last:border-b-0 sm:px-8 lg:px-6">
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

export function CheckpointStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20">
      <SectionHead n="01" label="The checklist" title={<>Every line is one checkpoint. <span className="text-muted">All {CHECKPOINTS} of them.</span></>}>
        Each checkpoint is marked pass, warning or fail on the engineer&apos;s mobile checklist, with live photos and video as evidence. Nothing is skipped to save time.
      </SectionHead>
      <figure className="mt-10 lg:ml-[15rem]">
        <div className="grid grid-cols-[repeat(26,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(52,minmax(0,1fr))]" role="img" aria-label={`Sample result: ${CHECKPOINTS} checkpoints, most passed, a few marked warning or fail`}>
          {Array.from({ length: CHECKPOINTS }, (_, i) => {
            const flag = SAMPLE_FLAGS[i + 1];
            return <span key={i} className={cn("h-7 rounded-[2px] sm:h-9", flag ? flagFill[flag] : "bg-foreground/80")} />;
          })}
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
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">Sample result, for illustration</span>
        </figcaption>
      </figure>
    </section>
  );
}

/* ───────────────────────── services index ───────────────────────── */

export function ServicesIndex() {
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="02" label="Index" title="What you can do here" />
      <ul className="mt-10 lg:ml-[15rem]">
        {SERVICES_INDEX.map((s) => (
          <li key={s.code} id={s.id} className="scroll-mt-28 border-t border-foreground/15 last:border-b">
            <Link href={s.cta.href} className="group grid gap-x-6 gap-y-2 py-6 transition-colors sm:grid-cols-[5.5rem_1fr_auto] lg:grid-cols-[5.5rem_1.1fr_1.6fr_auto] lg:items-baseline">
              <span className="font-mono text-xs font-bold text-accent">{s.code}</span>
              <span>
                <span className="block text-2xl font-medium tracking-[-0.02em] transition-colors group-hover:text-accent">{s.title}</span>
                <span className="block text-sm text-muted">{s.who}</span>
              </span>
              <span className="text-sm text-foreground/75 sm:col-start-2 lg:col-start-auto">{s.get}</span>
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] sm:col-start-3 sm:row-start-1 lg:col-start-auto lg:row-start-auto">
                {s.cta.label}
                <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </span>
            </Link>
          </li>
        ))}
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
            <p className={cn(mono, "mt-3 text-white/40")}>Sample readings, for illustration</p>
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
                    <span className="block text-[9px] uppercase tracking-[0.12em] opacity-70">{p.panel}</span>
                    <span className="block text-sm font-bold">{p.um} µm</span>
                  </div>
                </div>
              );
            })}
            <figcaption className={cn(mono, "absolute bottom-3 left-4 text-white/40")}>Fig. 2 · Top view</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── status line ───────────────────────── */

export function StatusLine() {
  return (
    <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="04" label="Booking" title="From booking to report, one status line.">
        You can follow every step from your dashboard, and WhatsApp tells you when the important ones happen.
      </SectionHead>
      <ol className="mt-12 grid gap-0 lg:ml-[15rem] lg:grid-cols-6">
        {TRACK.map((t, i) => {
          const last = i === TRACK.length - 1;
          return (
            <li key={t.code} className="relative border-l border-foreground/20 pb-8 pl-7 lg:border-l-0 lg:border-t lg:pb-0 lg:pl-0 lg:pr-5 lg:pt-8">
              <span className={cn("absolute -left-[7px] top-0 h-3.5 w-3.5 rounded-full lg:-top-[7px] lg:left-0", last ? "bg-accent ring-4 ring-accent/20" : "bg-foreground")} aria-hidden />
              <p className={cn("font-mono text-[11px] font-bold uppercase tracking-[0.18em]", last ? "text-accent" : "text-foreground")}>{t.code}</p>
              <p className="mt-2 font-medium">{t.title}</p>
              <p className="mt-1 text-sm text-muted">{t.body}</p>
              {t.whatsapp && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-success">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden /> WhatsApp update
                </p>
              )}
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
      <SectionHead n="05" label="IQ Certified" title="A badge buyers can open and read.">
        Sellers and dealers can have a car inspected before it is listed. Once our team approves the 260-point report, the car carries the IQ CERTIFIED badge on the
        marketplace, and the report is one tap away for every buyer.
      </SectionHead>

      <div className="mt-12 grid gap-10 lg:ml-[15rem] lg:grid-cols-[1fr_1fr] lg:items-center">
        <div className="relative mx-auto w-full max-w-sm">
          <div className="receipt-edge bg-surface px-6 pb-10 pt-6 font-mono text-[13px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
            <p className="text-center text-xs font-bold uppercase tracking-[0.3em]">Vahan Souq</p>
            <p className="mt-1 text-center text-[11px] uppercase tracking-[0.2em] text-muted">Certification · per car</p>
            <div className="my-4 border-t border-dashed border-foreground/30" />
            <ReceiptLine label="260-point inspection" value="incl." />
            <ReceiptLine label="Photos + walkaround" value="incl." />
            <ReceiptLine label="Quality review" value="incl." />
            <ReceiptLine label="Report on listing" value="incl." />
            <ReceiptLine label="Badge" value="IQ CERTIFIED" />
            <div className="my-4 border-t border-dashed border-foreground/30" />
            <ReceiptLine label="Fee" value={`${IQ_FEE}.00`} strong />
            <ReceiptLine label="GST" value="as applicable" />
            <p className="mt-4 pr-20 text-[11px] text-muted">Pay by UPI, card or netbanking. Dealers can also pay from wallet credits.</p>
          </div>
          {/* rubber stamp */}
          <div className="stamp pointer-events-none absolute -right-6 -bottom-6 grid h-28 w-28 rotate-[-14deg] place-items-center rounded-full border-[3px] border-accent text-center text-accent sm:-right-10" aria-hidden>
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
            <Link href="/?service=IQ_CERTIFICATION#book" className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
              Certify my car
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15"><ArrowRight className="h-5 w-5" aria-hidden /></span>
            </Link>
            <Link href="/used-cars?certified=true" className="inline-flex h-14 items-center justify-center rounded-full border border-foreground/20 px-6 font-semibold transition-colors hover:border-foreground">
              See certified cars
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── sellers vs dealers ───────────────────────── */

export function Sellers() {
  return (
    <section id="sell" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n="06" label="Selling" title="One car or a whole showroom." />
      <div className="mt-10 overflow-x-auto lg:ml-[15rem]">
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
          <tfoot>
            <tr>
              <td />
              <td className="pr-4 pt-6">
                <Link href="/?service=SELL_CAR#book" className="inline-flex items-center gap-2 font-semibold hover:text-accent">Sell my car <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
              </td>
              <td className="pt-6">
                <Link href="/become-dealer" className="inline-flex items-center gap-2 font-semibold hover:text-accent">Become a dealer <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
              </td>
            </tr>
          </tfoot>
        </table>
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
