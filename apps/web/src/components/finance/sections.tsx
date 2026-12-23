/**
 * Building blocks shared by the /loans and /insurance pages, in the landing page's "inspection document"
 * style: a form header strip, § section rails, a status line, a document checklist and numbered notes.
 * Server components; the interactive parts (calculator, plate start, job card) are passed in.
 */
import Link from "next/link";
import { ScrollArea } from "@/components/common/ui/scroll-area";
import { Check, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { SectionHead, mono } from "../landing/sections";
import { COVER_ROWS, COVER_TYPES, type DocGroup, type Faq, type Step } from "./content";

export { SectionHead };

/** `toolFirst`: below lg the aside (the page's tool) comes straight after the intro, and the points follow it as a compact grid. */
export function FinanceHero({ crumb, strap, title, lede, points, aside, toolFirst }: { crumb: string; strap: string; title: React.ReactNode; lede: string; points: string[]; aside: React.ReactNode; toolFirst?: boolean }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-2">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-foreground/10 pb-3 text-sm text-muted">
        <ol className="flex items-center gap-1.5">
          <li><Link href="/" className="hover:text-foreground">Home</Link></li>
          <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
          <li aria-current="page" className="font-medium text-foreground">{crumb}</li>
        </ol>
        <span className="hidden sm:inline">{strap}</span>
      </nav>
      <div className={cn("grid pb-6", toolFirst ? "gap-6 pt-8" : "gap-10 pt-10", "lg:grid-cols-[1.25fr_1fr] lg:items-start lg:gap-16 lg:pt-14")}>
        <div className="min-w-0 lg:pt-6">
          <h1 className="text-[clamp(2.2rem,11.5vw,2.8rem)] sm:text-[clamp(2.8rem,7vw,6.2rem)] font-medium leading-[0.94] tracking-[-0.055em]">{title}</h1>
          <p className={cn("max-w-xl leading-relaxed text-foreground/70 lg:mt-8 lg:text-lg", toolFirst ? "mt-5 sm:max-lg:max-w-[54%]" : "mt-8 text-lg")}>{lede}</p>
          <ol className={cn("mt-10 max-w-xl border-t border-foreground/15", toolFirst && "max-lg:hidden")}>
            {points.map((p, i) => (
              <li key={p} className="flex items-baseline gap-4 border-b border-foreground/15 py-3">
                <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-medium">{p}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-0">{aside}</div>
        {toolFirst && (
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:hidden">
            {points.map((p) => (
              <li key={p} className="rounded-2xl border border-foreground/15 p-3.5 text-[13px] font-medium leading-snug">
                <Check className="mb-2 h-4 w-4 text-accent" strokeWidth={3} aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Numbered section wrapper: § rail on the left, content indented under the title on large screens. */
export function Section({ id, n, label, title, intro, children }: { id: string; n: string; label: string; title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
      <SectionHead n={n} label={label} title={title}>{intro}</SectionHead>
      <div className="mt-12 lg:ml-[15rem]">{children}</div>
    </section>
  );
}

/** The status line: each step a dot on one rule, the last one in signal red. */
export function StepLine({ steps }: { steps: Step[] }) {
  return (
    <ol className={cn("grid gap-0", { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" }[steps.length] ?? "lg:grid-cols-5")}>
      {steps.map((t, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={t.code} className="relative border-l border-foreground/20 pb-8 pl-7 lg:border-l-0 lg:border-t lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-8">
            <span className={cn("absolute -left-[7px] top-0 h-3.5 w-3.5 rounded-full lg:-top-[7px] lg:left-0", last ? "bg-accent ring-4 ring-accent/20" : "bg-foreground")} aria-hidden />
            <p className={cn("font-mono text-xs font-bold uppercase tracking-[0.18em]", last ? "text-accent" : "text-foreground")}>{t.code}</p>
            <p className="mt-2 font-medium">{t.title}</p>
            <p className="mt-1 text-sm text-muted">{t.body}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Document checklist: one ruled column per group, items with an empty tick box like a paper form. */
export function DocChecklist({ groups, footnote }: { groups: DocGroup[]; footnote?: string }) {
  return (
    <>
      <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-foreground/10 md:grid-cols-3">
        {groups.map((g, gi) => (
          <div key={g.title} className="bg-surface p-6">
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-lg font-medium tracking-[-0.01em]">{g.title}</span>
              <span className="font-mono text-xs text-muted">{String.fromCharCode(65 + gi)}</span>
            </p>
            {g.note && <p className="mt-1 text-xs text-muted">{g.note}</p>}
            <ul className="mt-5 space-y-3">
              {g.items.map((item) => (
                <li key={item} className="flex gap-3 text-sm">
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded-[4px] border-[1.5px] border-foreground/40" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {footnote && <p className="mt-4 text-xs text-muted">{footnote}</p>}
    </>
  );
}

/** Ruled list of short title + body pairs with a mono index, e.g. checks before signing or add-ons. */
export function IndexList({ items, columns = 1 }: { items: { title: string; body: string }[]; columns?: 1 | 2 }) {
  return (
    <ul className={cn("border-t border-foreground/15", columns === 2 && "md:grid md:grid-cols-2 md:gap-x-10")}>
      {items.map((it, i) => (
        <li key={it.title} className="grid grid-cols-[3rem_1fr] gap-2 border-b border-foreground/15 py-5">
          <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
          <span>
            <span className="block font-medium">{it.title}</span>
            <span className="mt-1 block text-sm text-muted">{it.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Policy types against what they pay for, drawn as an inspection sheet with ticks and crosses. */
export function CoverMatrix() {
  return (
    <ScrollArea label="What each policy covers" className="rounded-[1.75rem] bg-surface">
      <table className="w-full min-w-[34rem] border-collapse sm:min-w-[40rem] text-left text-sm">
        <caption className="sr-only">What each type of car insurance policy covers</caption>
        <thead>
          <tr className="border-b border-dashed border-foreground/20">
            <th scope="col" className={cn(mono, "sticky left-0 z-[1] bg-surface px-4 py-4 font-normal text-muted sm:px-6")}>Pays for</th>
            {COVER_TYPES.map((t) => (
              <th key={t.key} scope="col" className={cn("w-[22%] px-4 py-4 align-bottom font-normal", t.key === "comp" && "bg-foreground/[0.04]")}>
                <span className="block font-mono text-xs font-bold tracking-[0.18em] text-accent">{t.code}</span>
                <span className="mt-1 block text-base font-medium">{t.title}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COVER_ROWS.map((r) => (
            <tr key={r.label} className="border-b border-foreground/10">
              <th scope="row" className="sticky left-0 z-[1] bg-surface px-4 py-4 font-normal sm:px-6">
                <span className="block font-medium">{r.label}</span>
                <span className="block text-xs text-muted">{r.detail}</span>
              </th>
              {COVER_TYPES.map((t) => {
                const yes = r[t.key];
                return (
                  <td key={t.key} className={cn("px-4 py-4", t.key === "comp" && "bg-foreground/[0.04]")}>
                    {yes ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-foreground text-white"><Check className="h-4 w-4" aria-hidden /><span className="sr-only">Covered</span></span>
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-foreground/20 text-muted"><X className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">Not covered</span></span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="px-6 py-5 text-xs text-muted">Exact terms depend on the insurer and the policy wording.</td>
            {COVER_TYPES.map((t) => (
              <td key={t.key} className={cn("px-4 py-5 align-top text-xs text-muted", t.key === "comp" && "bg-foreground/[0.04]")}>{t.note}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </ScrollArea>
  );
}

/** Numbered questions that open in place, like the landing page's notes. */
export function FaqNotes({ faqs }: { faqs: Faq[] }) {
  return (
    <div>
      {faqs.map((f, i) => (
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
  );
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
