import type { Metadata } from "next";
import { DocChecklist, FaqNotes, FinanceHero, Section, StepLine, faqJsonLd } from "@/components/finance/sections";
import { RequestForm } from "@/components/landing/request-form";
import { SELL_DOCS, SELL_FAQS, SELL_POINTS, SELL_SERVICES, SELL_STEPS } from "@/components/sell/content";
import { SellPaths } from "@/components/sell/sections";
import { ValuationSlip } from "@/components/sell/valuation-slip";
import { SITE_NAME, jsonLd } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Sell Your Car: Free Price Estimate & IQ Certification | ${SITE_NAME}` },
  description:
    "Selling your car? Get a free rough price estimate in seconds, get it IQ Certified with a 260-point inspection for ₹1,299 + GST, and list it on the Vahan Souq marketplace for OTP-verified buyers.",
  alternates: { canonical: "/sell" },
  openGraph: { url: "/sell" },
};

export default function SellPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd(SELL_FAQS)) }} />
      <FinanceHero
        crumb="Sell your car"
        strap="Sell your car · Estimate, certify, list"
        title={
          <>
            Know the price
            <br />
            <span className="text-accent">before</span> the buyer does.
          </>
        }
        lede="Get a rough price range for your car in seconds. Then sell it the way that suits you: get it IQ Certified so buyers see a 260-point report up front, list it on the marketplace, or both."
        points={SELL_POINTS}
        aside={<ValuationSlip />}
      />

      <Section id="ways-to-sell" n="01" label="Paths" title="Two ways to sell. Take one, or both." intro="Certification answers a buyer's questions before they ask. The marketplace puts the car in front of them.">
        <SellPaths />
      </Section>

      <Section id="how-it-works" n="02" label="Process" title="From seller card to sold." intro="One status line, from the call back to closing the listing.">
        <StepLine steps={SELL_STEPS} />
      </Section>

      <Section id="documents" n="03" label="Documents" title="Keep these ready." intro="Usually needed when you sell a car in India. Have them in one place before you talk to buyers.">
        <DocChecklist groups={SELL_DOCS} footnote="The RTO and the buyer may ask for more, for example when the car moves to another state." />
      </Section>

      <Section id="book" n="04" label="Call back" title="Fill in the seller card. We'll call you." intro="Pick selling or IQ Certification, leave your number, and we take it from there.">
        <RequestForm services={SELL_SERVICES} title="Seller card" />
      </Section>

      <Section id="faq" n="05" label="Notes" title="Questions about selling your car.">
        <FaqNotes faqs={SELL_FAQS} />
      </Section>
      <div className="h-10" />
    </>
  );
}
