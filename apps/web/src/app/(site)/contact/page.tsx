import type { Metadata } from "next";
import Link from "next/link";
import { Block, LinkRow, PageHeader } from "@/components/legal/kit";
import { RequestForm } from "@/components/landing/request-form";
import { SITE_NAME, absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export const metadata: Metadata = {
  title: { absolute: `Contact Vahan Souq: Request a Call Back | ${SITE_NAME}` },
  description: `Ask Vahan Souq for a call back about a car inspection${ALL_SERVICES_LIVE ? ", IQ Certification, selling your car, a car loan or motor insurance" : ""}. Or book an inspection online.`,
  alternates: { canonical: "/contact" },
  openGraph: openGraph("/contact"),
};

const ROUTES = [
  { href: "/book", label: "Book an inspection online", note: "New or used car PDI: pick the car, the place and a slot" },
  { href: "/#faq", label: "Common questions", note: "PDI, IQ Certification, reports and payments" },
  { href: "/guides", label: "Buying guides", note: "Documents, RC transfer, insurance transfer and test drives" },
  { href: "/sample-report", label: "See a sample report", note: "What the 260-point report looks like" },
];

const DEALER_ROUTES = [
  { href: "/become-dealer", label: "Become a dealer", note: "Register your showroom. Cars go live after a KYC check" },
  { href: "/login", label: "Dealer sign in", note: "Listings, enquiries and your plan" },
];

export default function ContactPage() {
  const page = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${SITE_NAME}`,
    url: absoluteUrl("/contact"),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(page) }} />
      <PageHeader
        crumb="Contact"
        title={
          <>
            Talk to us.
            <br />
            <span className="text-accent">We&apos;ll</span> call you back.
          </>
        }
        lede="Tell us what you need and leave your mobile number. Our team calls you back to understand the details. For an inspection, you can also book a slot online right away."
      />

      <section className="mx-auto max-w-7xl px-4 pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-start lg:gap-16">
          <div id="call-back" className="scroll-mt-24">
            <RequestForm title="Call-back request" />
            <p className="mt-4 text-sm text-muted">
              We use these details only to call you back about the service you chose. See our{" "}
              <Link href="/privacy" className="font-medium text-accent underline underline-offset-4">privacy policy</Link>.
            </p>
          </div>

          <div className="space-y-10">
            <div>
              <h2 className="text-xl font-medium">Prefer to do it yourself?</h2>
              <div className="mt-4 border-t border-foreground/15">
                {ROUTES.map((r) => <LinkRow key={r.href} {...r} />)}
              </div>
            </div>
            {ALL_SERVICES_LIVE && (
              <div>
                <h2 className="text-xl font-medium">Dealers</h2>
                <div className="mt-4 border-t border-foreground/15">
                  {DEALER_ROUTES.map((r) => <LinkRow key={r.href} {...r} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {ALL_SERVICES_LIVE && (
        <Block id="about-a-car" title="About a car on the marketplace?" intro="Each listing has its own enquiry box. Use it to message, call or WhatsApp the dealer, or ask for a test drive. Your enquiry goes straight to the dealer who listed the car.">
          <div className="max-w-xl border-t border-foreground/15">
            <LinkRow href="/marketplace" label="Find the car" note="Open the listing and use its enquiry box" />
          </div>
        </Block>
      )}

      <Block id="your-data" title="Questions about your data?" intro="To see, correct or delete the personal data we hold about you, or to raise a complaint, see the grievance section of our privacy policy.">
        <div className="max-w-xl border-t border-foreground/15">
          <LinkRow href="/privacy#grievance" label="Privacy policy: your rights and grievances" />
          <LinkRow href="/terms" label="Terms of use" />
        </div>
      </Block>
      <div className="h-16" />
    </>
  );
}
