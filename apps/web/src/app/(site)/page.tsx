import type { Metadata } from "next";
import { Booking, CheckpointStrip, IqCertified, LandingHero, Notes, PaintDepth, Sellers, ServicesIndex, StatusLine } from "@/components/landing/sections";
import { FAQS } from "@/components/landing/content";
import { SITE_NAME, jsonLd, openGraph } from "@/lib/config/site";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

/** Marketing landing page for the whole platform. The used-car marketplace home lives at /marketplace; it and the other services open after launch. */
export const metadata: Metadata = {
  title: { absolute: `260-Point Car Inspection (PDI) ${ALL_SERVICES_LIVE ? "& Certified Used Cars" : "for New & Used Cars"} | ${SITE_NAME}` },
  description: ALL_SERVICES_LIVE
    ? "Book a 260-point Pre-Delivery Inspection for a new or used car, buy IQ Certified used cars, and get car loans and motor insurance from Vahan Souq."
    : "Book a 260-point Pre-Delivery Inspection for a new or used car and get the full report before you pay. Buying, selling, car loans and motor insurance are coming soon.",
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
