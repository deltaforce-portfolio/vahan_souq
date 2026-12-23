import type { Metadata } from "next";
import { Block, LinkRow, PageHeader } from "@/components/legal/kit";
import { CHECKPOINTS, IQ_FEE, MODULES } from "@/components/landing/content";
import { SITE_NAME, absoluteUrl, jsonLd, openGraph } from "@/lib/config/site";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export const metadata: Metadata = {
  title: { absolute: `About ${SITE_NAME}: Car Inspections${ALL_SERVICES_LIVE ? " & Certified Used Cars" : " Before You Pay"}` },
  description: ALL_SERVICES_LIVE
    ? "Vahan Souq inspects new and used cars on 260 checkpoints, lists IQ Certified cars from verified dealers, and helps with car loans and motor insurance."
    : "Vahan Souq inspects new and used cars on 260 checkpoints, so you know the car before you pay. Buying, selling, car loans and motor insurance are coming soon.",
  alternates: { canonical: "/about" },
  openGraph: openGraph("/about"),
};

const SERVICES = [
  {
    title: "Car inspections (PDI)",
    body: `A ${CHECKPOINTS}-point check of a new car at the showroom or stockyard before delivery, or of a used car at the seller's or dealer's location before you pay.`,
    href: "/book",
    cta: "Book an inspection",
  },
  {
    title: ALL_SERVICES_LIVE ? "IQ Certified marketplace" : "IQ Certified marketplace (coming soon)",
    body: `${ALL_SERVICES_LIVE ? "" : "Opens after our launch. "}Used cars from dealers and owners. Cars that pass our ${CHECKPOINTS}-point inspection carry the IQ CERTIFIED badge, with the report attached to the listing.`,
    href: "/marketplace",
    cta: ALL_SERVICES_LIVE ? "Browse cars" : "What to expect",
  },
  {
    title: ALL_SERVICES_LIVE ? "Car loans" : "Car loans (coming soon)",
    body: (ALL_SERVICES_LIVE ? "" : "Opens after our launch. ") + "Estimate your EMI, check eligibility before the paperwork, upload documents once and follow the application. The lender makes the decision.",
    href: "/loans",
    cta: ALL_SERVICES_LIVE ? "Ask about a loan" : "What to expect",
  },
  {
    title: ALL_SERVICES_LIVE ? "Motor insurance" : "Motor insurance (coming soon)",
    body: (ALL_SERVICES_LIVE ? "" : "Opens after our launch. ") + "A new policy or a renewal. Quotes and payment links come to your dashboard. The insurer decides the cover and the premium.",
    href: "/insurance",
    cta: ALL_SERVICES_LIVE ? "Get a quote" : "What to expect",
  },
];

const STEPS = [
  { title: "Book a slot", body: "Choose a new or used car inspection, the car, the place and a time that suits you." },
  { title: "An engineer is assigned", body: "You can see who is coming and follow the status from your dashboard." },
  { title: `${CHECKPOINTS} checkpoints on the car`, body: "The engineer works through each part of the checklist and records photos and a walkaround video." },
  { title: "Quality review", body: "Our team reviews the report before it is released to you." },
  { title: "The report is yours", body: "Open it on your dashboard as a PDF or a web link you can share with family, the seller or your bank." },
];

const AUDIENCES = [
  {
    title: "Buying a car",
    body: "Get a new car checked before you sign for delivery, or a used car checked before you pay." + (ALL_SERVICES_LIVE ? " Or pick a car that already has its report on the marketplace." : ""),
    links: [
      { href: "/book", label: "Book an inspection" },
      ALL_SERVICES_LIVE ? { href: "/marketplace", label: "Browse the marketplace" } : { href: "/sample-report", label: "See a sample report" },
    ],
  },
  {
    title: ALL_SERVICES_LIVE ? "Selling your own car" : "Selling your own car (coming soon)",
    body: `${ALL_SERVICES_LIVE ? "" : "Opens after our launch. "}List your car on the marketplace. You can add IQ Certification for ${IQ_FEE} + GST, so buyers see an independent report.`,
    links: [{ href: "/sell", label: ALL_SERVICES_LIVE ? "Sell your car" : "What to expect" }],
  },
  {
    title: ALL_SERVICES_LIVE ? "Running a dealership" : "Running a dealership (coming soon)",
    body: (ALL_SERVICES_LIVE ? "" : "Opens after our launch. ") + "List your stock, get OTP-verified enquiries in one inbox, and certify cars one by one. Dealer accounts go live after a KYC check.",
    links: ALL_SERVICES_LIVE
      ? [
          { href: "/become-dealer", label: "Become a dealer" },
          { href: "/login", label: "Dealer sign in" },
        ]
      : [{ href: "/become-dealer", label: "What to expect" }],
  },
];

export default function AboutPage() {
  const org = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${SITE_NAME}`,
    url: absoluteUrl("/about"),
    about: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(org) }} />
      <PageHeader
        crumb="About"
        title={
          <>
            Know the car
            <br />
            <span className="text-accent">before</span> you sign.
          </>
        }
        lede={
          ALL_SERVICES_LIVE
            ? `Vahan Souq helps you buy, sell and finance a car with the facts in front of you. Our engineers inspect cars on ${CHECKPOINTS} checkpoints, our marketplace shows that report next to the price, and we help you apply for a loan or an insurance policy. Our listings and guides focus on Chennai and Tamil Nadu.`
            : `Vahan Souq helps you pay for a car with the facts in front of you. Our engineers inspect new and used cars on ${CHECKPOINTS} checkpoints and you get the full report. Buying, selling, loans and insurance here are coming soon. Our guides focus on Chennai and Tamil Nadu.`
        }
      />

      <Block id="what-we-do" title="What we do." intro={ALL_SERVICES_LIVE ? "Four services that fit together. You can use any one of them on its own." : "Inspections are open today. The other three open after our launch."}>
        <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-foreground/10 md:grid-cols-2">
          {SERVICES.map((s) => (
            <div key={s.title} className="flex flex-col bg-surface p-6 sm:p-8">
              <h3 className="text-xl font-medium tracking-[-0.01em]">{s.title}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{s.body}</p>
              <div className="mt-4 border-t border-foreground/15">
                <LinkRow href={s.href} label={s.cta} />
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block id="how-an-inspection-works" title="How an inspection works." intro="The same steps for a new car and a used car.">
        <ol className="max-w-3xl border-t border-foreground/15">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-foreground/15 py-5">
              <span className="text-sm font-semibold text-accent">{i + 1}.</span>
              <span>
                <span className="block font-medium">{s.title}</span>
                <span className="mt-1 block text-[15px] text-muted">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-10 max-w-3xl rounded-[1.5rem] bg-surface p-6">
          <h3 className="font-medium">What the checklist covers</h3>
          <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {MODULES.map((m) => (
              <li key={m.title} className="text-sm">
                <span className="block font-medium">{m.title}</span>
                <span className="block text-muted">{m.body}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted">
            The report records the car&apos;s condition on the day of the inspection. It is not a warranty.
          </p>
          <div className="mt-4 border-t border-foreground/15">
            <LinkRow href="/sample-report" label="See a sample report" />
          </div>
        </div>
      </Block>

      <Block id="who-its-for" title="Who it's for.">
        <div className="grid gap-6 md:grid-cols-3">
          {AUDIENCES.map((a) => (
            <div key={a.title} className="flex flex-col rounded-[1.5rem] border border-foreground/15 p-6">
              <h3 className="text-lg font-medium">{a.title}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{a.body}</p>
              <div className="mt-4 border-t border-foreground/15">
                {a.links.map((l) => <LinkRow key={l.href} href={l.href} label={l.label} />)}
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block id="how-we-work" title="How we work.">
        <ul className="max-w-3xl space-y-3 text-[15px] leading-relaxed">
          {[
            "We report what we find, including the faults. A report is released only after our team has reviewed it.",
            "PDI prices depend on the vehicle segment, so we confirm the price for your car instead of publishing one that may not apply.",
            ...(ALL_SERVICES_LIVE ? ["Dealers are KYC-verified before their cars go live, and buyers verify their mobile number with an OTP before an enquiry reaches a dealer."] : []),
            ...(ALL_SERVICES_LIVE ? ["On loans and insurance, the lender or insurer makes the decision. We help you apply and keep you updated."] : []),
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid max-w-3xl gap-x-10 border-t border-foreground/15 sm:grid-cols-2 sm:border-t-0">
          <LinkRow href="/contact" label="Contact us" note="Ask for a call back" />
          <LinkRow href="/guides" label="Buying guides" note="Documents, RC and insurance transfer" />
        </div>
      </Block>
      <div className="h-16" />
    </>
  );
}
