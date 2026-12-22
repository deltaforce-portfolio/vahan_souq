import Link from "next/link";
import type { Metadata } from "next";
import { GuidesRail, HowItWorks, InspectBand, Notes, RowHead, SellAndFinance, wrap } from "@/components/landing/sections";
import { LandingHero } from "@/components/landing/hero";
import { BrowseByBudget, CityTiles, ComparePairs, QuickFind } from "@/components/landing/discover";
import { RequestForm } from "@/components/landing/request-form";
import { FAQS } from "@/components/landing/content";
import { CarRail } from "@/components/common/car/car-rail";
import { SITE_NAME, jsonLd } from "@/lib/config/site";

/** Marketing landing page for the whole platform, full width. The used-car marketplace home lives at /marketplace. */
export const metadata: Metadata = {
  title: { absolute: `260-Point Car Inspection (PDI), IQ Certified Used Cars, Loans & Insurance | ${SITE_NAME}` },
  description:
    "Book a 260-point Pre-Delivery Inspection for a new or used car, buy IQ Certified used cars, and get car loans and motor insurance from Vahan Souq.",
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Landing() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <LandingHero />
      <BrowseByBudget />
      <CarRail wide title="Featured cars" subtitle="Picked by our team from live listings." params={{ featured: true }} href="/used-cars" />
      <QuickFind />
      <InspectBand />
      <ComparePairs />
      <CityTiles />
      <CarRail wide title="IQ Certified cars" subtitle="Passed the 260-point check, report on the listing." params={{ certified: true }} href="/used-cars?certified=true" />
      <SellAndFinance />
      <HowItWorks />
      <GuidesRail />

      <section id="book" className={`${wrap} scroll-mt-24 pt-16 sm:pt-20`}>
        <div className="grid gap-8 rounded-[2rem] bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16 lg:p-12">
          <RowHead label="Get started" title="Prefer a call? Leave your number.">
            Tell us what you need: a PDI, IQ Certification, selling your car, a loan or insurance. We call you back. To pick an inspection date and time yourself,{" "}
            <Link href="/book" className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4">book a PDI online</Link>.
          </RowHead>
          <RequestForm />
        </div>
      </section>

      <Notes />
      <div className="h-16" />
    </>
  );
}
