/**
 * Building blocks for the About, Contact, Privacy and Terms pages: a breadcrumb and page header, plain
 * numbered sections, a contents list, link rows, and the "draft" and "to be confirmed" markers the legal
 * pages use until the owner supplies the missing facts. Server components, clean classic styling.
 */
import Link from "next/link";
import { ScrollArea } from "@/components/common/ui/scroll-area";
import { ArrowUpRight, FileWarning } from "lucide-react";
import { cn } from "@/lib/utils/format";

export interface Crumb { href?: string; label: string }

/** Home › Page breadcrumb. The last crumb is the current page. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.label} className="flex items-center gap-1.5">
              {c.href && !last ? (
                <Link href={c.href} className="transition-colors hover:text-foreground">{c.label}</Link>
              ) : (
                <span className="text-foreground" aria-current={last ? "page" : undefined}>{c.label}</span>
              )}
              {!last && <span aria-hidden>›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Breadcrumb, title and lede. `children` sits under the lede (notices, meta lines). */
export function PageHeader({ crumb, title, lede, children }: { crumb: string; title: React.ReactNode; lede: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-7xl px-4 pt-6">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: crumb }]} />
      <div className="max-w-4xl pb-4 pt-8">
        <h1 className="text-[clamp(2.4rem,5.5vw,4.4rem)] font-medium leading-[1] tracking-[-0.045em]">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground/75">{lede}</p>
        {children && <div className="mt-6 space-y-4">{children}</div>}
      </div>
    </header>
  );
}

/** A clearly visible gap in the text: a fact the owner must supply before the page goes live. */
export function Tbc({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-0.5 inline rounded-md border border-dashed border-warning bg-warning/10 px-1.5 py-0.5 text-[0.92em] font-medium text-warning">
      To be confirmed: {children}
    </span>
  );
}

/** The banner at the top of the Privacy and Terms pages until a legal advisor has signed them off. */
export function DraftNotice() {
  return (
    <div role="note" className="flex max-w-3xl gap-3 rounded-[1.25rem] border border-warning/60 bg-warning/10 px-5 py-4 text-sm">
      <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden />
      <div>
        <p className="font-semibold text-warning">Draft — this page is pending review by Vahan Souq&apos;s legal advisor.</p>
        <p className="mt-1 text-foreground/75">
          Items marked <span className="font-medium text-warning">To be confirmed</span> are still missing and will be filled in before this page is final.
        </p>
      </div>
    </div>
  );
}

/** "Last updated" style meta line. */
export function MetaLine({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted">{children}</p>;
}

export interface TocItem { id: string; title: string }

/** "On this page" list of section links. */
export function Contents({ items, label = "On this page" }: { items: TocItem[]; label?: string }) {
  return (
    <nav aria-label={label} className="mx-auto max-w-7xl px-4 pt-6">
      <div className="max-w-3xl rounded-[1.5rem] bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
        <ol className="mt-3 grid gap-x-8 sm:grid-cols-2">
          {items.map((it, i) => (
            <li key={it.id}>
              <a href={`#${it.id}`} className="flex items-baseline gap-3 py-1.5 text-sm pointer-coarse:py-3 transition-colors hover:text-accent">
                <span className="w-5 shrink-0 text-xs font-semibold text-accent">{i + 1}.</span>
                {it.title}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

/** Numbered text section: heading, then readable prose (paragraphs and lists styled via descendants). */
export function LegalSection({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-14">
      <div className="max-w-3xl border-t border-foreground/15 pt-6">
        <h2 className="flex items-baseline gap-3 text-2xl font-medium tracking-[-0.02em]">
          <span className="text-base font-semibold text-accent">{n}.</span>
          {title}
        </h2>
        <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-foreground/85 [&_a]:font-medium [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_h3]:pt-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground">
          {children}
        </div>
      </div>
    </section>
  );
}

/** Bulleted list for prose sections. */
export function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A simple two-or-more column table for "what we collect / why / who sees it". */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: React.ReactNode[][] }) {
  return (
    <ScrollArea label={caption} className="rounded-[1.25rem] bg-surface">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-foreground/15">
            {head.map((h) => (
              <th key={h} scope="col" className="px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="border-b border-foreground/10 last:border-b-0">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-5 py-4 align-top font-medium">{cell}</th>
                ) : (
                  <td key={i} className="px-5 py-4 align-top text-foreground/75">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}

/** A row link with an arrow, for "where to next" lists. */
export function LinkRow({ href, label, note }: { href: string; label: string; note?: string }) {
  return (
    <Link href={href} className="group flex items-center justify-between gap-4 border-b border-foreground/15 py-4">
      <span>
        <span className="block font-medium transition-colors group-hover:text-accent">{label}</span>
        {note && <span className="mt-0.5 block text-sm text-muted">{note}</span>}
      </span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

/** Page section with a heading and optional intro, for the About and Contact pages. */
export function Block({ id, title, intro, children, className }: { id?: string; title: string; intro?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={cn("mx-auto max-w-7xl scroll-mt-24 px-4 pt-16", className)}>
      <div className="border-t border-foreground/15 pt-6">
        <h2 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
