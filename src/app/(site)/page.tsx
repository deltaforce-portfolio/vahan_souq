import type { Metadata } from "next";
import { CheckpointStrip, IqCertified, LandingHero, Notes, PaintDepth, SectionHead, Sellers, ServicesIndex, StatusLine } from "@/components/landing/sections";
import { RequestForm } from "@/components/landing/request-form";
import { FAQS } from "@/components/landing/content";
import { SITE_NAME, jsonLd } from "@/lib/config/site";

/** Marketing landing page for the whole platform. The used-car marketplace home lives at /marketplace. */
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
      <CheckpointStrip />
      <ServicesIndex />
      <PaintDepth />
      <StatusLine />
      <IqCertified />
      <Sellers />

      <section id="book" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24">
        <SectionHead n="07" label="Get started" title="Fill in the job card. We'll call you.">
          Book a PDI, certify a car, list one for sale, or ask about a loan or insurance.
        </SectionHead>
        <div className="mt-10 lg:ml-[15rem]">
          <RequestForm />
        </div>
      </section>

      <Notes />
      <div className="h-10" />
    </>
  );
}
