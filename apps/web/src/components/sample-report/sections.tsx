/**
 * /sample-report: a sample 260-point PDI report laid out as the landing page's "inspection document".
 * Server components only; results always carry a text label and an icon, never colour alone.
 */
import Link from "next/link";
import { ScrollArea } from "@/components/common/ui/scroll-area";
import { ArrowRight, Check, ChevronDown, Download, TriangleAlert, X } from "lucide-react";
import { Ring } from "@/components/common/inspect/kit";
import { Logo } from "@/components/layout/site-header";
import { asset } from "@/lib/utils/asset";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { SectionHead, mono } from "../landing/sections";
import { BRAKES, CHECKPOINTS, FLAGGED, OBD, REPORT_META, REPORT_MODULES, REPORT_PDF, ROAD_TEST, SAMPLE_PAINT, TYRES, countResults, resultOf, type Result } from "./content";

export const RESULT_LABEL: Record<Result, string> = { pass: "Pass", attention: "Worth a look", fail: "Issue" };
const RESULT_FILL: Record<Result, string> = { pass: "bg-foreground/80", attention: "bg-amber-400", fail: "bg-accent" };
const RESULT_ICON = { pass: Check, attention: TriangleAlert, fail: X } as const;

/** Result badge: coloured dot + icon + word, so meaning survives without colour (and in print). */
export function ResultBadge({ result, className }: { result: Result; className?: string }) {
  const Icon = RESULT_ICON[result];
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full border border-foreground/15 pl-1.5 pr-3 text-xs font-medium", className)}>
      <span className={cn("grid h-4 w-4 place-items-center rounded-full", result === "pass" ? "bg-foreground text-white" : result === "attention" ? "bg-amber-400 text-[#111]" : "bg-accent text-white")}>
        <Icon className="h-3 w-3" strokeWidth={3} aria-hidden />
      </span>
      {RESULT_LABEL[result]}
    </span>
  );
}

/** Wrapper matching finance Section, without the large top padding on print. */
function Section({ id, n, label, title, intro, children }: { id: string; n: string; label: string; title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-32 px-4 pt-20 print:px-0 print:pt-8">
      <SectionHead n={n} label={label} title={title}>{intro}</SectionHead>
      <div className="mt-10 lg:ml-[15rem] print:mt-5">{children}</div>
    </section>
  );
}

function SampleTag({ className }: { className?: string }) {
  return <span className={cn(mono, "text-muted", className)}>Sample readings, for illustration</span>;
}

/* ───────────────────────── download + jump bar ───────────────────────── */

export function DownloadPdf({ className, children = "Download PDF" }: { className?: string; children?: React.ReactNode }) {
  return (
    <a href={asset(REPORT_PDF)} download className={cn("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors", className)}>
      <Download className="h-4 w-4 shrink-0" aria-hidden />
      {children}
    </a>
  );
}

const PARTS = [
  ["summary", "Verdict"],
  ["checklist", "Checklist"],
  ["paint", "Paint depth"],
  ["obd", "OBD-II"],
  ["tyres", "Tyres"],
  ["road-test", "Road test"],
] as const;

/** Stays under the site header while the report scrolls: jump to a part, or save the PDF. */
export function ReportNav() {
  return (
    <div className="sticky top-[4.5rem] z-30 border-y border-foreground/10 bg-background print:hidden">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5">
        <nav aria-label="Parts of the report" className="no-scrollbar relative -ml-3 min-w-0 flex-1 overflow-x-auto">
          <ul className="flex">
            {PARTS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="flex h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium text-muted transition-colors hover:text-foreground sm:px-4">{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <DownloadPdf className="h-11 shrink-0 bg-foreground px-4 text-sm text-background hover:bg-foreground/85">
          <span><span className="max-sm:sr-only">Download </span>PDF</span>
        </DownloadPdf>
      </div>
    </div>
  );
}

/* ───────────────────────── watermark + hero ───────────────────────── */

/** Faint diagonal "SAMPLE" over the whole page; fixed, so it also repeats on every printed page. */
export function Watermark() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1] grid select-none place-items-center overflow-hidden" aria-hidden>
      <span className="rotate-[-24deg] font-mono text-[clamp(6rem,22vw,20rem)] font-bold uppercase leading-none tracking-[0.08em] text-foreground/[0.045]">Sample</span>
    </div>
  );
}

export function ReportHero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-2 print:px-0 print:pt-0">
      <Logo className="mb-4 hidden print:inline-flex" />
      <div className={cn(mono, "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-3 text-muted")}>
        <span>Form VS / PDI-{CHECKPOINTS}</span>
        <span className="hidden sm:inline">Sample report · Not a real car</span>
        <span>India</span>
      </div>

      <div className="grid gap-10 pb-6 pt-10 lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-16 lg:pt-14 print:grid-cols-[1.05fr_1fr] print:gap-6 print:pb-0 print:pt-6">
        <div className="min-w-0 lg:pt-6">
          <p className={cn(mono, "text-accent")}>Sample report</p>
          <h1 className="mt-4 text-[clamp(2.2rem,11.5vw,2.8rem)] sm:text-[clamp(2.8rem,7vw,6.2rem)] font-medium leading-[0.94] tracking-[-0.055em] print:text-[3.1rem]">
            What your <span className="whitespace-nowrap"><span className="font-mono font-bold tracking-[-0.06em] text-accent">{CHECKPOINTS}</span>-point</span> report looks like.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/70 print:mt-4 print:text-sm">
            This is the report you get after a Vahan Souq Pre-Delivery Inspection, filled in for a made-up used car. Every section, reading and engineer note below is a
            sample, so you can see exactly what is checked and how findings are written up before you book.
          </p>
          <p role="note" className="mt-6 max-w-xl rounded-2xl border border-dashed border-foreground/25 px-5 py-4 text-sm text-muted">
            <strong className="font-semibold text-foreground">Sample only.</strong> The car, readings, fault codes and notes are illustrative and do not describe a real vehicle. A real
            report also includes live photos and walkaround video for each finding.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
            <DownloadPdf className="h-14 bg-accent px-7 text-white hover:bg-accent-hover max-sm:w-full">Download sample PDF</DownloadPdf>
            <Link href="/book" className="inline-flex h-14 items-center justify-center rounded-full border border-foreground/20 px-7 font-semibold transition-colors hover:border-foreground max-sm:w-full">
              Book a PDI
            </Link>
          </div>
        </div>

        {/* cover sheet */}
        <div className="relative">
          <div className="grid-paper relative overflow-hidden rounded-[1.75rem] bg-surface p-6 sm:p-8">
            <p className={cn(mono, "text-muted")}>Cover sheet</p>
            <dl className="mt-5 border-t border-foreground/15">
              {REPORT_META.map((m) => (
                <div key={m.label} className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-foreground/10 py-2.5 text-sm">
                  <dt className={cn(mono, "self-center text-muted")}>{m.label}</dt>
                  <dd className="font-medium">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="stamp pointer-events-none absolute right-0 -top-6 grid h-32 w-32 print:-top-10 print:right-2 print:h-[128px] print:w-[128px] print:origin-top-right print:scale-75 rotate-[12deg] place-items-center rounded-full border-[3px] border-accent text-center text-accent xl:-right-6" aria-hidden>
            <div className="grid h-[108px] w-[108px] place-items-center rounded-full border border-accent">
              <span className="font-mono text-[10px] font-bold uppercase leading-tight tracking-[0.12em]">
                Vahan Souq
                <br />
                <span className="text-[17px] tracking-[0.08em]">Sample</span>
                <br />
                Not a real car
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── § 01 summary ───────────────────────── */

export function Summary() {
  const t = countResults();
  const pct = Math.round((t.pass / t.checked) * 100);
  return (
    <Section id="summary" n="01" label="Verdict" title={<>Buy after two fixes. <span className="text-muted">Ask about the repaint.</span></>} intro="The engineer's overall view, then the checkpoints that need your attention. Sample verdict for a made-up car.">
      <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-foreground/10 md:grid-cols-[auto_1fr] print:break-inside-avoid print:grid-cols-[auto_1fr]">
        <div className="grid place-items-center bg-surface p-8">
          <Ring pct={pct} size={170}>
            <span>
              <span className="block font-mono text-4xl font-bold tracking-[-0.04em]">{pct}%</span>
              <span className={cn(mono, "mt-1 block text-muted")}>passed</span>
            </span>
          </Ring>
        </div>
        <div className="bg-surface p-6 sm:p-8">
          <dl className="grid gap-px sm:grid-cols-3 overflow-hidden rounded-2xl bg-foreground/10">
            {(["pass", "attention", "fail"] as const).map((r) => (
              <div key={r} className="flex items-center justify-between bg-background p-4 sm:block">
                <dt><ResultBadge result={r} /></dt>
                <dd className="font-mono text-3xl sm:mt-3 font-bold tracking-[-0.04em]">
                  {t[r]}
                  <span className="sr-only"> of {t.checked} checkpoints</span>
                </dd>
              </div>
            ))}
          </dl>
          <figure className="mt-6">
            <div
              className="grid grid-cols-[repeat(26,minmax(0,1fr))] gap-[2px] sm:grid-cols-[repeat(52,minmax(0,1fr))]"
              role="img"
              aria-label={`Sample result: ${t.pass} of ${t.checked} checkpoints passed, ${t.attention} worth a look, ${t.fail} issues`}
            >
              {Array.from({ length: CHECKPOINTS }, (_, i) => (
                <span key={i} className={cn("h-5 rounded-[1px] print:border print:border-foreground/40", RESULT_FILL[resultOf(i + 1)])} />
              ))}
            </div>
            <figcaption className={cn(mono, "mt-3 flex justify-between text-muted")}>
              <span>001</span>
              <span>All {CHECKPOINTS} checkpoints · sample</span>
              <span>{CHECKPOINTS}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <h3 className="mt-12 print:mt-6 print:break-after-avoid text-2xl font-medium tracking-[-0.02em]">To act on before you pay</h3>
      <ul className="mt-5 border-t border-foreground/15">
        {[...FLAGGED].sort((a, b) => (a.result === b.result ? a.n - b.n : a.result === "fail" ? -1 : 1)).map((f) => (
          <li key={f.n} className="grid gap-x-6 gap-y-2 border-b border-foreground/15 py-4 print:break-inside-avoid print:py-2.5 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline">
            <span className="font-mono text-xs font-bold text-accent">#{String(f.n).padStart(3, "0")}</span>
            <span>
              <span className="block font-medium">{f.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{f.module}</span>
              <span className="mt-1 block text-sm text-foreground/75">{f.note}</span>
            </span>
            <ResultBadge result={f.result} className="justify-self-start sm:row-start-1 sm:col-start-3" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ───────────────────────── § 02 checklist ───────────────────────── */

export function Checklist() {
  return (
    <Section
      id="checklist"
      n="02"
      label="The checklist"
      title={<>Seven modules. <span className="text-muted">{CHECKPOINTS} checkpoints.</span></>}
      intro="A real report lists every checkpoint with its result. Here each module shows a few named checkpoints, including every one that was flagged; the rest passed."
    >
      <div className="space-y-3">
        {REPORT_MODULES.map((m, i) => {
          const t = countResults(m.from, m.to);
          const shown = m.checks.length;
          return (
            <details key={m.title} open={i === 0} className="group rounded-[1.5rem] bg-surface print:break-inside-avoid">
              <summary className="grid cursor-pointer list-none grid-cols-[2rem_1fr_auto] items-baseline gap-2 rounded-[1.5rem] px-5 py-5 sm:grid-cols-[2.5rem_1fr_auto] sm:px-7 print:py-3 [&::-webkit-details-marker]:hidden">
                <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl font-medium tracking-[-0.02em]">{m.title}</h3>
                  <p className="mt-1 text-sm text-muted">{m.summary}</p>
                  <p className={cn(mono, "mt-2 text-[11px] text-muted print:text-[9px]")}>
                    #{String(m.from).padStart(3, "0")}–{String(m.to).padStart(3, "0")} · {t.checked} checked · {t.pass} pass
                    {t.attention > 0 && ` · ${t.attention} worth a look`}
                    {t.fail > 0 && ` · ${t.fail} issue`}
                  </p>
                </div>
                <span className="grid h-9 w-9 place-items-center self-center rounded-full border border-foreground/15 print:hidden" aria-hidden>
                  <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </span>
              </summary>
              <ScrollArea label={`${m.title}: checkpoint results`} className="px-5 pb-5 sm:px-7">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="sr-only">{m.title}: sample checkpoint results</caption>
                  <thead>
                    <tr className="border-y border-dashed border-foreground/20">
                      <th scope="col" className={cn(mono, "w-10 py-2.5 pr-3 font-normal text-muted sm:w-16")}>No.</th>
                      <th scope="col" className={cn(mono, "py-2.5 pr-3 font-normal text-muted")}>Checkpoint<span className="max-sm:sr-only"> and engineer note</span></th>
                      <th scope="col" className={cn(mono, "w-px py-2.5 font-normal text-muted sm:w-36")}>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.checks.map((c) => {
                      const r = resultOf(c.n);
                      return (
                        <tr key={c.n} className="border-b border-foreground/10 align-top">
                          <td className="py-3 pr-3 font-mono text-xs text-muted print:py-1.5">{String(c.n).padStart(3, "0")}</td>
                          <th scope="row" className="py-3 pr-3 font-normal print:py-1.5">
                            <span className="block font-medium">{c.name}</span>
                            {r !== "pass" && c.note && <span className="mt-1 block text-foreground/70">{c.note}</span>}
                          </th>
                          <td className="py-2.5 print:py-1"><ResultBadge result={r} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="pt-3 text-xs text-muted">
                        {t.checked - shown} more checkpoints in this module, all passed in this sample.
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </ScrollArea>
            </details>
          );
        })}
      </div>
    </Section>
  );
}

/* ───────────────────────── § 03 paint depth ───────────────────────── */

/** Top view of a car as a blueprint (same drawing as the landing page's paint-depth figure). */
function TopView() {
  return (
    <svg viewBox="0 0 200 400" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      {[
        [38, 78],
        [150, 78],
        [38, 290],
        [150, 290],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="40" rx="3" strokeOpacity="0.5" />
      ))}
      <rect x="48" y="22" width="104" height="356" rx="42" />
      <path d="M56 118 Q100 104 144 118" strokeOpacity="0.6" />
      <path d="M60 128 Q100 112 140 128 L134 168 Q100 160 66 168 Z" strokeOpacity="0.8" />
      <rect x="66" y="172" width="68" height="104" rx="8" strokeOpacity="0.6" strokeDasharray="3 3" />
      <path d="M66 280 Q100 288 134 280 L140 312 Q100 324 60 312 Z" strokeOpacity="0.8" />
      <path d="M56 326 Q100 338 144 326" strokeOpacity="0.6" />
      <path d="M48 170 H60 M48 226 H60 M48 282 H60 M140 170 H152 M140 226 H152 M140 282 H152" strokeOpacity="0.6" />
      <path d="M48 162 l-12 -4 v10 z M152 162 l12 -4 v10 z" strokeOpacity="0.7" />
      <path d="M100 8 V392" strokeOpacity="0.15" strokeDasharray="2 4" />
    </svg>
  );
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function PaintReport() {
  const typical = median(SAMPLE_PAINT.map((p) => p.um));
  const flagged = (um: number) => um > typical * 1.6;
  return (
    <section id="paint" className="mx-auto max-w-7xl scroll-mt-32 px-4 pt-20 print:break-inside-avoid print:px-0 print:pt-8">
      <div className="theme-island overflow-hidden rounded-[2.25rem] bg-foreground text-white">
        <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-14 print:grid-cols-[1.25fr_1fr] print:items-center print:gap-6 print:p-7">
          <div className="flex flex-col">
            <p className={cn(mono, "text-white/50")}>§ 03 <span className="mx-1 opacity-50">/</span> Paint depth</p>
            <h2 className="mt-4 text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-5xl">One panel reads well above the rest.</h2>
            <p className="mt-5 max-w-md text-lg text-white/65">
              Paint thickness measured on every panel, in microns (µm). The rear-right door reads more than twice the typical panel, so it has most likely been repainted.
            </p>
            <ScrollArea label="Paint-depth readings" className="mt-8">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Sample paint-depth readings by panel</caption>
                <thead>
                  <tr className="border-b border-white/20">
                    <th scope="col" className={cn(mono, "py-2 pr-3 font-normal text-white/50")}>Panel</th>
                    <th scope="col" className={cn(mono, "py-2 pr-3 text-right font-normal text-white/50")}>Reading</th>
                    <th scope="col" className={cn(mono, "py-2 font-normal text-white/50")}>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_PAINT.map((p) => (
                    <tr key={p.panel} className="border-b border-white/10">
                      <th scope="row" className="py-2 pr-3 font-normal">{p.panel}</th>
                      <td className={cn("py-2 pr-3 text-right font-mono font-bold", flagged(p.um) && "text-accent")}>{p.um} µm</td>
                      <td className="py-2">{flagged(p.um) ? <span className="font-medium text-amber-300">Worth a look: likely repainted</span> : <span className="text-white/65">Original paint range</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollArea>
            <p className={cn(mono, "mt-4 text-white/60")}>Typical panel ~{typical} <span className="normal-case">µm</span> · sample readings, for illustration</p>
          </div>

          <figure className="grid-paper-dark relative mx-auto aspect-[4/5] w-full max-w-md rounded-[1.5rem] border border-white/10" aria-label="Top view of the car with the paint reading on each panel">
            <div className="absolute inset-y-[6%] left-1/2 w-[46%] -translate-x-1/2 text-white/70">
              <TopView />
            </div>
            {SAMPLE_PAINT.map((p) => (
              <div key={p.panel} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden>
                <div className={cn("whitespace-nowrap rounded-md px-2 py-1 text-center font-mono leading-tight", flagged(p.um) ? "bg-accent text-white" : "bg-white/10 text-white backdrop-blur-sm")}>
                  <span data-paint-label className="block text-[10px] uppercase tracking-[0.12em]">{p.panel}</span>
                  <span className="block text-sm font-bold">{p.um} µm{flagged(p.um) && " !"}</span>
                </div>
              </div>
            ))}
            <figcaption className={cn(mono, "absolute bottom-3 left-4 text-white/60")}>Fig. 1 · Top view · sample</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── § 04 OBD-II ───────────────────────── */

export function ObdScan() {
  return (
    <Section id="obd" n="04" label="OBD-II scan" title={<>No stored codes. <span className="text-muted">One pending code to recheck.</span></>} intro="A scanner plugged into the car's diagnostic port reads fault codes the dashboard may not show. A pending code means the car has seen a fault once but not confirmed it.">
      <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-foreground/10 md:grid-cols-2 print:break-inside-avoid print:grid-cols-2">
        <div className="bg-surface p-6 sm:p-8 print:p-5">
          <dl className="space-y-5">
            <div>
              <dt className={cn(mono, "text-muted")}>Check-engine lamp (MIL)</dt>
              <dd className="mt-1 text-lg font-medium">{OBD.mil}</dd>
            </div>
            <div>
              <dt className={cn(mono, "text-muted")}>Stored codes</dt>
              <dd className="mt-1 text-lg font-medium">{OBD.stored.length ? OBD.stored.map((c) => c.code).join(", ") : "None"}</dd>
            </div>
            <div>
              <dt className={cn(mono, "text-muted")}>Pending codes</dt>
              {OBD.pending.map((c) => (
                <dd key={c.code} className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="rounded-md bg-foreground px-2 py-1 font-mono text-sm font-bold text-white">{c.code}</span>
                  <span className="text-sm">{c.text}</span>
                  <ResultBadge result="attention" />
                </dd>
              ))}
            </div>
          </dl>
          <p className="mt-6 border-t border-dashed border-foreground/20 pt-4 text-sm text-muted">
            Engineer note: not confirmed by the car. Recheck after a longer drive; if it becomes a stored code, have the exhaust after-treatment checked before you pay.
          </p>
        </div>
        <div className="bg-surface p-6 sm:p-8 print:p-5">
          <table className="w-full border-collapse text-left text-sm">
            <caption className={cn(mono, "pb-3 text-left text-muted")}>Readiness monitors</caption>
            <tbody>
              {OBD.readiness.map((r) => (
                <tr key={r.label} className="border-b border-foreground/10">
                  <th scope="row" className="py-2 pr-3 font-normal">{r.label}</th>
                  <td className="py-2 text-right">
                    {r.ready ? (
                      <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" aria-hidden />Complete</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium"><TriangleAlert className="h-4 w-4 text-amber-500" aria-hidden />Not complete</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="mt-6 w-full border-collapse text-left text-sm">
            <caption className={cn(mono, "pb-3 text-left text-muted")}>Live readings</caption>
            <tbody>
              {OBD.readings.map((r) => (
                <tr key={r.label} className="border-b border-foreground/10">
                  <th scope="row" className="py-2 pr-3 font-normal">{r.label}</th>
                  <td className="py-2 text-right font-mono font-bold">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <SampleTag className="mt-4 block" />
    </Section>
  );
}

/* ───────────────────────── § 05 tyres & brakes ───────────────────────── */

export function Tyres() {
  return (
    <Section id="tyres" n="05" label="Tyres & brakes" title="Five tyres, read one by one." intro="Tread depth at the shallowest groove, the DOT code for when each tyre was made, and how evenly it has worn. Uneven wear can point to alignment or suspension problems.">
      <ScrollArea label="Tyre readings" className="rounded-[1.75rem] bg-surface print:break-inside-avoid">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">Sample tyre readings</caption>
          <thead>
            <tr className="border-b border-dashed border-foreground/20">
              <th scope="col" className={cn(mono, "px-6 py-4 font-normal text-muted")}>Tyre</th>
              <th scope="col" className={cn(mono, "px-3 py-4 text-right font-normal text-muted")}>Tread</th>
              <th scope="col" className={cn(mono, "px-3 py-4 font-normal text-muted")}>Made (wk/yr)</th>
              <th scope="col" className={cn(mono, "px-3 py-4 font-normal text-muted")}>Wear</th>
              <th scope="col" className={cn(mono, "px-6 py-4 font-normal text-muted")}>Result</th>
            </tr>
          </thead>
          <tbody>
            {TYRES.map((t) => {
              const r = t.n ? resultOf(t.n) : "pass";
              return (
                <tr key={t.position} className="border-b border-foreground/10 last:border-b-0">
                  <th scope="row" className="px-6 py-3 font-medium">{t.position}</th>
                  <td className="px-3 py-3 text-right font-mono font-bold">{t.tread}</td>
                  <td className="px-3 py-3 font-mono">{t.dot}</td>
                  <td className="px-3 py-3">{t.wear}</td>
                  <td className="px-6 py-3">
                    <ResultBadge result={r} />
                    {t.note && <span className="ml-2 text-xs text-muted">{t.note}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-foreground/10 md:grid-cols-4 print:break-inside-avoid print:grid-cols-4">
        {BRAKES.map((b) => (
          <div key={b.label} className="bg-surface p-4">
            <dt className={cn(mono, "text-muted")}>{b.label}</dt>
            <dd className="mt-1 font-medium">{b.value}</dd>
          </div>
        ))}
      </dl>
      <SampleTag className="mt-4 block" />
    </Section>
  );
}

/* ───────────────────────── § 06 road test ───────────────────────── */

export function RoadTest() {
  return (
    <Section id="road-test" n="06" label="Road test" title="Out on the road, not on the stand." intro={`Sample route: ${ROAD_TEST.route}. The engineer drives the car and notes how it behaves.`}>
      <ul className="border-t border-foreground/15 md:grid md:grid-cols-2 md:gap-x-10 print:grid print:grid-cols-2 print:gap-x-8">
        {ROAD_TEST.notes.map((it, i) => (
          <li key={it.title} className="grid grid-cols-[3rem_1fr_auto] gap-2 border-b border-foreground/15 py-5 print:break-inside-avoid print:py-3">
            <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
            <span>
              <span className="block font-medium">{it.title}</span>
              <span className="mt-1 block text-sm text-muted">{it.body}</span>
            </span>
            <ResultBadge result="pass" className="self-start" />
          </li>
        ))}
      </ul>
      <SampleTag className="mt-4 block" />
    </Section>
  );
}

/* ───────────────────────── § 07 next ───────────────────────── */

export function NextSteps() {
  return (
    <div className="print:hidden">
    <Section id="next" n="07" label="Next" title="Get this report for your car." intro={ALL_SERVICES_LIVE ? "Book an engineer before you pay for a car, or browse used cars that already carry their report." : "Book an engineer before you pay for a car."}>
      <div className="grid-paper rounded-[1.75rem] bg-surface p-6 sm:p-8">
        <ol className="max-w-xl border-t border-foreground/15">
          {[
            "Book a PDI for a new or used car and pick a slot",
            "An engineer checks all 260 points, with photos and video",
            "Our team reviews it, then the report is yours as a PDF and a web link",
          ].map((p, i) => (
            <li key={p} className="flex items-baseline gap-4 border-b border-foreground/15 py-3">
              <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-medium">{p}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col gap-3 whitespace-nowrap sm:flex-row sm:flex-wrap">
          <Link href="/book?service=PDI_USED" className="group inline-flex h-14 items-center justify-between gap-6 rounded-full bg-accent pl-6 pr-1.5 font-semibold text-white transition-colors hover:bg-accent-hover">
            Book a PDI
            <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15"><ArrowRight className="h-5 w-5" aria-hidden /></span>
          </Link>
          {ALL_SERVICES_LIVE && (
            <Link href="/used-cars?certified=true" className="inline-flex h-14 items-center justify-center rounded-full border border-foreground/20 px-6 font-semibold transition-colors hover:border-foreground">
              See IQ Certified cars
            </Link>
          )}
          <DownloadPdf className="h-14 border border-foreground/20 px-6 hover:border-foreground">Download sample PDF</DownloadPdf>
        </div>
      </div>
      <p className="mt-6 text-xs text-muted">This page is a sample. The vehicle, readings, fault codes, verdict and notes are illustrative and do not describe a real car.</p>
    </Section>
    </div>
  );
}
