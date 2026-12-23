import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FinanceHero, Section } from "@/components/finance/sections";
import { GUIDES } from "@/components/guides/content";
import { ActionLink, Notice, formatGuideDate } from "@/components/guides/guide-article";
import { SITE_NAME, absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export const metadata: Metadata = {
  title: { absolute: `Used Car Buying Guides: Documents, RC Transfer, Insurance | ${SITE_NAME}` },
  description:
    "Guides to buying a used car in India: documents to collect, RC and insurance transfer, a test drive checklist and how to spot accident damage.",
  alternates: { canonical: "/guides" },
  openGraph: openGraph("/guides"),
};

export default function GuidesIndexPage() {
  const list = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Used car buying guides",
    url: absoluteUrl("/guides"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: GUIDES.length,
      itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/guides/${g.slug}`), name: g.title })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(list) }} />
      <FinanceHero
        crumb="Guides"
        strap="Buying a used car · Tamil Nadu"
        title={
          <>
            Know the paperwork
            <br />
            <span className="text-accent">before</span> you pay.
          </>
        }
        lede="Short, practical guides for buying a used car: what to collect from the seller, how the RC and insurance move to your name, and what to check on the car itself."
        points={GUIDES.map((g) => g.short)}
        aside={
          <div className="rounded-[1.75rem] bg-surface p-6">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Before you start</p>
            <p className="mt-4 text-sm text-muted">
              Written by the Vahan Souq team. Rules, forms and fees are set by each state and RTO and can change, so every guide points you to the official source to confirm.
            </p>
            <div className="mt-4 border-t border-foreground/15">
              <ActionLink link={{ href: "/book?service=PDI_USED", label: "Book a used-car inspection" }} />
              <ActionLink link={ALL_SERVICES_LIVE ? { href: "/used-cars?certified=true", label: "Browse certified used cars" } : { href: "/sample-report", label: "See a sample inspection report" }} />
            </div>
          </div>
        }
      />

      <Section id="all-guides" n="01" label="Guides" title="All guides.">
        <ol className="border-t border-foreground/15">
          {GUIDES.map((g, i) => (
            <li key={g.slug} className="border-b border-foreground/15">
              <Link href={`/guides/${g.slug}`} className="group grid grid-cols-[3rem_1fr_auto] items-start gap-2 py-6">
                <span className="pt-1 font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block text-xl font-medium tracking-[-0.02em] transition-colors group-hover:text-accent">{g.title}</span>
                  <span className="mt-2 block max-w-2xl text-sm text-muted">{g.description}</span>
                  <span className="mt-2 block font-mono text-xs uppercase tracking-[0.16em] text-muted">Updated {formatGuideDate(g.updated)}</span>
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-8"><Notice /></div>
      </Section>
      <div className="h-10" />
    </>
  );
}
