import type { Metadata } from "next";
import { Booking, CheckpointStrip, IqCertified, LandingHero, Notes, PaintDepth, Sellers, ServicesIndex, StatusLine } from "@/components/landing/sections";
import { FAQS } from "@/components/landing/content";
import { SITE_NAME, jsonLd, openGraph } from "@/lib/config/site";

/** Marketing landing page for the whole platform. The used-car marketplace home lives at /marketplace. */
export const metadata: Metadata = {
  title: { absolute: `260-Point Car Inspection (PDI) & Certified Used Cars | ${SITE_NAME}` },
  description:
    "Book a 260-point Pre-Delivery Inspection for a new or used car, buy IQ Certified used cars, and get car loans and motor insurance from Vahan Souq.",
  alternates: { canonical: "/" },
  openGraph: openGraph("/"),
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

      <Booking />
      <Notes />
      <div className="h-10" />
    </>
  );
}
