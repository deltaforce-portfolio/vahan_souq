/**
 * Sections specific to the /sell page; the generic ones (hero, § sections, status line, checklist, FAQ)
 * come from ../finance/sections.
 */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, ClipboardCheck, Handshake, PhoneCall, Plus, Send, Store, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { mono } from "../landing/sections";
import { DocChecklist, StepLine } from "../finance/sections";
import { SELL_DOCS, SELL_PATHS, SELL_STEPS } from "./content";

function PathTicks({ items, ink, className }: { items: string[]; ink: boolean; className?: string }) {
  return (
    <ul className={cn("grid gap-2.5 text-sm leading-snug", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check className={cn("mt-0.5 h-4 w-4 shrink-0", ink ? "text-white/60" : "text-accent")} strokeWidth={3} aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The two ways to sell, as two columns of one ruled sheet. The certified path carries the IQ fee. */
export function SellPaths() {
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2 lg:gap-px lg:overflow-hidden lg:rounded-[1.75rem] lg:bg-foreground/10">
        {SELL_PATHS.map((p, i) => {
          const ink = i === 0; // below lg the certified path is the dark card
          return (
          <article key={p.code} className={cn("relative flex flex-col p-6 max-lg:rounded-[1.75rem] max-sm:p-5 lg:p-8", ink ? "ink-below-lg bg-surface max-lg:bg-foreground max-lg:text-white" : "bg-surface")}>
            <p className={cn(mono, "flex items-baseline justify-between gap-3 text-muted", ink && "max-lg:text-white/60")}>
              <span>
                Path {String.fromCharCode(65 + i)} <span className="mx-1 opacity-50">/</span> <span className={cn("font-bold text-accent", ink && "max-lg:text-white")}>{p.code}</span>
              </span>
              {ink && <span>Optional</span>}
            </p>
            <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em] max-lg:mt-3 max-lg:text-[1.7rem] max-lg:leading-tight">{p.title}</h3>
            <p className={cn("mt-2 text-muted max-lg:text-[15px] max-lg:leading-snug", ink && "max-lg:text-white/75")}>{p.lede}</p>
            {/* phones: the details fold away; from tablet up they are always listed */}
            <details className={cn("group/more mt-4 border-y sm:hidden", ink ? "border-white/15" : "border-foreground/15")}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                What you get
                <Plus className="h-4 w-4 transition-transform group-open/more:rotate-45 motion-reduce:transition-none" aria-hidden />
              </summary>
              <PathTicks items={p.items} ink={ink} className="pb-4" />
            </details>
            <PathTicks items={p.items} ink={ink} className="mt-5 hidden sm:max-lg:grid" />
            <ul className="mt-6 hidden border-t border-foreground/15 lg:block">
              {p.items.map((item, j) => (
                <li key={item} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-foreground/15 py-3 text-sm">
                  <span className="font-mono text-xs font-bold text-accent">{String(j + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8 max-lg:pt-5">
              {p.price && (
                <p className="mb-5 flex items-baseline gap-2 max-lg:mb-4">
                  <span className="font-mono text-4xl font-bold tracking-[-0.05em]">{p.price}</span>
                  <span className={cn("text-sm text-muted", ink && "max-lg:text-white/60")}>per car, plus GST</span>
                </p>
              )}
              <Link
                href={p.cta.href}
                className={cn(
                  "group inline-flex h-14 w-full items-center justify-between rounded-full pl-6 pr-1.5 font-semibold transition-colors",
                  i === 0 ? "bg-accent text-white hover:bg-accent-hover" : "border border-foreground/20 hover:border-foreground",
                )}
              >
                {p.cta.label}
                <span className={cn("grid h-11 w-11 place-items-center rounded-full transition-transform group-hover:translate-x-0.5", i === 0 ? "bg-white/15" : "bg-foreground/5")}>
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </span>
              </Link>
            </div>
          </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted">You can do both: certify the car, then list it with the badge and the report attached.</p>
      <Link href="/become-dealer" className="group mt-8 inline-flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] max-lg:mt-4 max-lg:flex max-lg:min-h-16 max-lg:justify-between max-lg:rounded-2xl max-lg:border max-lg:border-foreground/15 max-lg:px-4 max-lg:font-sans max-lg:text-[15px] max-lg:normal-case max-lg:tracking-normal">
        Selling many cars? Become a dealer
        <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </Link>
    </>
  );
}

const STEP_ICONS: Record<string, LucideIcon> = { REQUESTED: Send, "CALL BACK": PhoneCall, INSPECTED: ClipboardCheck, LISTED: Store, SOLD: Handshake };

/** Seller's process: an icon timeline on phones, a 3 + 2 panel on tablets, the status line from lg. */
export function SellSteps() {
  return (
    <>
      <div className="hidden lg:block"><StepLine steps={SELL_STEPS} /></div>
      <ol className="grid grid-cols-1 overflow-hidden rounded-[1.75rem] bg-surface px-4 py-5 sm:grid-cols-6 sm:gap-px sm:bg-foreground/10 sm:p-0 lg:hidden">
        {SELL_STEPS.map((t, i) => {
          const last = i === SELL_STEPS.length - 1;
          const Icon = STEP_ICONS[t.code];
          return (
            <li key={t.code} className={cn("relative flex gap-4 sm:flex-col sm:bg-surface sm:p-5", i < 3 ? "sm:col-span-2" : "sm:col-span-3", !last && "pb-6")}>
              {!last && <span className="absolute bottom-0 left-[21px] top-11 w-0.5 bg-foreground/15 sm:hidden" aria-hidden />}
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full", last ? "bg-accent text-white" : "bg-background")} aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.14em]"><span className="text-accent">{i + 1}</span> {t.code}</p>
                <h3 className="mt-1 text-lg font-medium leading-snug tracking-[-0.01em]">{t.title}</h3>
                <p className="mt-1 text-sm leading-snug text-muted">{t.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

const DOC_COUNT = SELL_DOCS.reduce((n, g) => n + g.items.length, 0);

/** Documents to gather: boxes the seller can really tick below lg (nothing is stored), the paper form from lg. */
export function SellDocs({ footnote }: { footnote: string }) {
  return (
    <>
      <div className="hidden lg:block"><DocChecklist groups={SELL_DOCS} footnote={footnote} /></div>
      <div className="lg:hidden">
        <div className="doc-ticks overflow-hidden rounded-[1.75rem] bg-surface">
          <div className="grid gap-px bg-foreground/10 md:grid-cols-3">
            {SELL_DOCS.map((g) => (
              <fieldset key={g.title} className="min-w-0 bg-surface px-5 pb-3 pt-5">
                <legend className="float-left w-full text-lg font-medium tracking-[-0.01em]">{g.title}</legend>
                <div className="clear-both pt-1">
                  {g.note && <p className="pb-1 text-[13px] leading-snug text-muted">{g.note}</p>}
                  {g.items.map((item) => (
                    <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] leading-snug has-[:checked]:text-muted has-[:checked]:line-through">
                      <input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--accent)]" />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <p className="doc-count border-t border-foreground/10 px-5 py-4 text-sm font-semibold" data-total={DOC_COUNT} />
        </div>
        <p className="mt-4 text-xs text-muted">{footnote}</p>
      </div>
    </>
  );
}
