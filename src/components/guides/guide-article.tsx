/**
 * Guide pages in the site's "inspection document" style: a form header strip, an answer-first lede, § rails
 * down the left and a readable text column. Server components; the block types come from ./content.
 */
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { DocChecklist, FaqNotes, IndexList } from "../finance/sections";
import { mono } from "../landing/sections";
import { GUIDES, GUIDE_NOTICE, type Block, type Guide, type GuideLink } from "./content";

export function formatGuideDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function guideNumber(slug: string) {
  return String(GUIDES.findIndex((g) => g.slug === slug) + 1).padStart(2, "0");
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className="max-w-3xl text-lg leading-relaxed text-foreground/80">{block.text}</p>;
    case "list":
      return (
        <ul className="max-w-3xl border-t border-foreground/15">
          {block.items.map((item) => (
            <li key={item} className="flex gap-4 border-b border-foreground/15 py-3">
              <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return <div className="max-w-3xl"><IndexList items={block.items} /></div>;
    case "checklist":
      return <DocChecklist groups={block.groups} footnote={block.footnote} />;
    case "table":
      return (
        <div className="max-w-4xl overflow-x-auto rounded-[1.75rem] bg-surface">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <caption className="sr-only">{block.caption}</caption>
            <thead>
              <tr className="border-b border-dashed border-foreground/20">
                {block.head.map((h) => (
                  <th key={h} scope="col" className={cn(mono, "px-6 py-4 font-normal text-muted")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-b border-foreground/10 last:border-b-0">
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-6 py-4 align-top font-medium">{cell}</th>
                    ) : (
                      <td key={i} className="px-6 py-4 align-top text-muted">{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "note":
      return <Notice text={block.text} />;
  }
}

export function Notice({ text = GUIDE_NOTICE }: { text?: string }) {
  return (
    <p className="flex max-w-3xl gap-3 rounded-[1.25rem] border border-foreground/15 px-5 py-4 text-sm text-muted">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
      <span>{text}</span>
    </p>
  );
}

/** One § section of a guide: label on the left rail, heading and blocks in the text column. */
function GuideSectionView({ n, label, heading, id, blocks }: { n: string; label: string; heading: string; id: string; blocks: Block[] }) {
  return (
    <section id={id} className="scroll-mt-24 pt-16">
      <div className="grid gap-4 border-t border-foreground/15 pt-5 lg:grid-cols-[13rem_1fr]">
        <p className={cn(mono, "text-muted")}>
          § {n} <span className="mx-1 opacity-50">/</span> {label}
        </p>
        <div className="min-w-0">
          <h2 className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">{heading}</h2>
          <div className="mt-8 space-y-6">
            {blocks.map((b, i) => <BlockView key={i} block={b} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ActionLink({ link }: { link: GuideLink }) {
  return (
    <Link href={link.href} className="group flex items-center justify-between gap-4 border-b border-foreground/15 py-4 font-medium">
      <span className="transition-colors group-hover:text-accent">{link.label}</span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </span>
    </Link>
  );
}

export function GuideArticle({ guide }: { guide: Guide }) {
  const n = guideNumber(guide.slug);
  const related = guide.related.map((s) => GUIDES.find((g) => g.slug === s)).filter((g): g is Guide => !!g);
  const sectionCount = guide.sections.length;
  const pad = (i: number) => String(i).padStart(2, "0");

  return (
    <article className="mx-auto max-w-7xl px-4 pb-16 pt-2">
      <div className={cn(mono, "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-3 text-muted")}>
        <span>Form VS / Guide-{n}</span>
        <span className="hidden sm:inline">Buying a used car</span>
        <span>Tamil Nadu · India</span>
      </div>

      <nav aria-label="Breadcrumb" className="mt-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-foreground">Home</Link> /</li>
          <li><Link href="/guides" className="hover:text-foreground">Guides</Link> /</li>
          <li className="text-foreground" aria-current="page">{guide.short}</li>
        </ol>
      </nav>

      <header className="max-w-4xl pt-8">
        <h1 className="text-[clamp(2.2rem,5vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em]">{guide.title}</h1>
        <p className="mt-8 max-w-3xl text-xl leading-relaxed text-foreground/80">{guide.answer}</p>
        <p className={cn(mono, "mt-8 text-muted")}>
          By Vahan Souq team <span className="mx-2 opacity-50">/</span> Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time>
        </p>
        <div className="mt-6"><Notice /></div>
      </header>

      <nav aria-label="In this guide" className="mt-12 max-w-3xl">
        <p className={cn(mono, "text-muted")}>In this guide</p>
        <ol className="mt-3 border-t border-foreground/15">
          {guide.sections.map((s, i) => (
            <li key={s.id} className="border-b border-foreground/15">
              <a href={`#${s.id}`} className="flex items-baseline gap-4 py-2.5 hover:text-accent">
                <span className="font-mono text-xs font-bold text-accent">{pad(i + 1)}</span>
                {s.heading}
              </a>
            </li>
          ))}
          <li className="border-b border-foreground/15">
            <a href="#faq" className="flex items-baseline gap-4 py-2.5 hover:text-accent">
              <span className="font-mono text-xs font-bold text-accent">{pad(sectionCount + 1)}</span>
              Questions
            </a>
          </li>
        </ol>
      </nav>

      {guide.sections.map((s, i) => (
        <GuideSectionView key={s.id} n={pad(i + 1)} {...s} />
      ))}

      <section id="faq" className="scroll-mt-24 pt-16">
        <div className="grid gap-4 border-t border-foreground/15 pt-5 lg:grid-cols-[13rem_1fr]">
          <p className={cn(mono, "text-muted")}>
            § {pad(sectionCount + 1)} <span className="mx-1 opacity-50">/</span> Notes
          </p>
          <div className="min-w-0 max-w-3xl">
            <h2 className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">Questions</h2>
            <div className="mt-8"><FaqNotes faqs={guide.faqs} /></div>
          </div>
        </div>
      </section>

      <section className="pt-16">
        <div className="grid gap-10 border-t border-foreground/15 pt-5 lg:grid-cols-[13rem_1fr]">
          <p className={cn(mono, "text-muted")}>§ {pad(sectionCount + 2)} <span className="mx-1 opacity-50">/</span> Next</p>
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="text-xl font-medium">Next steps</h2>
              <div className="mt-4 border-t border-foreground/15">
                {guide.links.map((l) => <ActionLink key={l.href} link={l} />)}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-medium">Related guides</h2>
              <div className="mt-4 border-t border-foreground/15">
                {related.map((g) => <ActionLink key={g.slug} link={{ href: `/guides/${g.slug}`, label: g.short }} />)}
                <ActionLink link={{ href: "/guides", label: "All guides" }} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
