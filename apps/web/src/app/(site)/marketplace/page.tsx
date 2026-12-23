import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ClipboardCheck, FileSearch, Handshake, Landmark, MessageSquare, Plus, Search, ShieldCheck } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { CarRail } from "@/components/common/car/car-rail";
import { RecentRail } from "@/components/common/car/recent-rail";
import { EmiTeaser, ExploreCars, Testimonials } from "@/components/home/explore";
import { Photo } from "@/components/common/photo";
import { cutout } from "@/lib/config/cutouts";
import { CARS, CITIES } from "@/lib/mock/data";
import { jsonLd, openGraph } from "@/lib/config/site";
import { launchMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

export const metadata: Metadata = launchMetadata("buy", {
  alternates: { canonical: "/marketplace" },
  openGraph: openGraph("/marketplace"),
});

/** Cities that currently have live cars, with their counts, for crawlable city links. */
const CITY_LINKS = CITIES.map((city) => ({
  ...city,
  count: CARS.filter((c) => c.city?.slug === city.slug && (c.status === "LIVE" || c.status === "BOOKED")).length,
})).filter((c) => c.count > 0);

const USPS = [
  { icon: ClipboardCheck, title: "Engineer inspected", body: "Detailed multi-point checks with photos" },
  { icon: ShieldCheck, title: "Verified dealers", body: "KYC, GST and trade licence checked" },
  { icon: Landmark, title: "Easy financing", body: "EMI options on eligible cars" },
  { icon: MessageSquare, title: "Direct contact", body: "Call, WhatsApp or book a test drive" },
];

const STEPS = [
  { icon: Search, title: "Search & shortlist", body: "Filter by budget, brand, city, fuel and more to find cars that fit." },
  { icon: FileSearch, title: "Check the report", body: "Certified cars show a section-by-section inspection report from our engineers." },
  { icon: Handshake, title: "Meet the dealer", body: "Enquire, book a test drive and close the deal directly with a verified dealer." },
];

const FAQS = [
  { q: "What does “Certified” mean?", a: "A certified car has been inspected by a Vahan Souq engineer across a multi-point checklist. The inspection report, with ratings for each section, is available on the car page." },
  { q: "Who sells the cars on Vahan Souq?", a: "Cars are listed by dealers who have passed KYC verification, including GST and trade licence checks. You deal with the dealer directly." },
  { q: "Can I get a loan for a used car?", a: "Many listings are eligible for financing. Each car page has an EMI calculator so you can estimate your monthly payment before contacting the dealer." },
  { q: "How do I book a test drive?", a: "Open any car page and use the enquiry panel to call, WhatsApp or request a test drive with the dealer." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
      {children}
    </p>
  );
}

export default untilLaunch("buy", MarketplaceHome);

function MarketplaceHome() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <Hero />

      {/* trust row */}
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {USPS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex items-center gap-4 rounded-[1.75rem] bg-surface p-4 sm:p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-background">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted">{body}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <RecentRail />
      <CarRail title="Featured cars" subtitle="Hand-picked by our team" params={{ featured: true }} href="/used-cars?featured=true" />
      <ExploreCars />
      <CarRail title="Certified cars" subtitle="Inspected and certified by Vahan Souq engineers" params={{ certified: true }} href="/used-cars?certified=true" />

      {/* how it works */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr] lg:items-end">
          <div>
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-3 text-4xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl">Your next car in three steps</h2>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="flex flex-col rounded-[1.75rem] bg-surface p-6">
                <div className="flex items-center justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-full ${i === 0 ? "bg-accent text-white" : "bg-foreground text-white"}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-sm font-medium text-muted">0{i + 1}</span>
                </div>
                <h3 className="mt-8 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <EmiTeaser />
      <CarRail title="Fresh arrivals" subtitle="Newly listed by verified dealers" params={{ sort: "newest" }} href="/used-cars?sort=newest" />
      <Testimonials />

      {/* dealer CTA */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="theme-island relative overflow-hidden rounded-[2.25rem] bg-foreground p-8 text-white sm:p-12">
          <Photo {...cutout("seltos")} alt="" sizes="(min-width: 1024px) 460px, 1px" className="pointer-events-none absolute -bottom-4 right-6 hidden w-[36%] drop-shadow-[0_30px_30px_rgba(0,0,0,0.5)] lg:block" />
          <div className="relative max-w-lg">
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> For car dealers
            </p>
            <h2 className="mt-3 text-4xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl">Sell more cars with Vahan Souq</h2>
            <p className="mt-3 text-white/70">List your stock, get engineer certification, receive verified enquiries and manage every lead from one dashboard.</p>
            <Link href="/become-dealer" className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-white p-1 pl-6 font-semibold text-foreground transition-transform hover:scale-[1.02]">
              Become a dealer
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-white"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* used cars by city: plain links so crawlers reach every city page */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <Eyebrow>Browse by city</Eyebrow>
        <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Used cars near you</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {CITY_LINKS.map((c) => (
            <li key={c.slug}>
              <Link href={`/used-cars/${c.slug}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-medium transition-shadow hover:shadow-md">
                Used cars in {c.name} <span className="text-muted">({c.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-24 gap-8 px-4 py-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-3 text-4xl font-medium leading-tight tracking-[-0.03em] sm:text-5xl">Questions, answered</h2>
          <Link href="/used-cars" className="mt-8 inline-flex h-12 items-center gap-3 rounded-full bg-surface p-1 pl-6 text-sm font-semibold transition-shadow hover:shadow-md">
            Browse all cars
            <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-white"><ArrowUpRight className="h-4 w-4" aria-hidden /></span>
          </Link>
        </div>
        <div className="space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-[1.5rem] bg-surface px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-background transition-transform group-open:rotate-45">
                  <Plus className="h-4 w-4" aria-hidden />
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
