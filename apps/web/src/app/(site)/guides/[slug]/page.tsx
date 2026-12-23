import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { faqJsonLd } from "@/components/finance/sections";
import { GUIDES, getGuide } from "@/components/guides/content";
import { GuideArticle } from "@/components/guides/guide-article";
import { SITE_NAME, SITE_URL, absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";

/** One buying guide (/guides/rc-transfer-tamil-nadu). Every slug is prerendered, so the static export covers them all. */
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: "Guide not found", robots: { index: false } };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: openGraph(`/guides/${guide.slug}`, { type: "article", title: guide.title, description: guide.description, modifiedTime: guide.updated }),
  };
}

export default function GuidePage({ params }: Props) {
  // params are URL data: read them inside Suspense so navigation stays instant (Cache Components rule)
  return (
    <Suspense fallback={<div className="mx-auto min-h-[70vh] max-w-3xl px-4 pt-10" aria-busy="true" />}>
      <GuideContent params={params} />
    </Suspense>
  );
}

async function GuideContent({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = absoluteUrl(`/guides/${guide.slug}`);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        url,
        mainEntityOfPage: url,
        inLanguage: "en-IN",
        datePublished: guide.updated,
        dateModified: guide.updated,
        author: { "@type": "Organization", name: `${SITE_NAME} team`, url: absoluteUrl("/") },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Guides", item: absoluteUrl("/guides") },
          { "@type": "ListItem", position: 3, name: guide.short },
        ],
      },
      { "@type": "FAQPage", mainEntity: faqJsonLd(guide.faqs).mainEntity },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <GuideArticle guide={guide} />
    </>
  );
}
