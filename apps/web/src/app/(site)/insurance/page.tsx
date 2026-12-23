import type { Metadata } from "next";
import { CoverMatrix, DocChecklist, FaqNotes, FinanceHero, IndexList, Section, StepLine, faqJsonLd } from "@/components/finance/sections";
import { ADD_ONS, INSURANCE_DOCS, INSURANCE_FAQS, INSURANCE_POINTS, INSURANCE_SERVICES, INSURANCE_STEPS } from "@/components/finance/content";
import { PlateStart, type PlateKind } from "@/components/landing/plate";
import { RequestForm } from "@/components/landing/request-form";
import { mono } from "@/components/landing/sections";
import { SITE_NAME, jsonLd, openGraph } from "@/lib/config/site";
import { launchMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";
import { cn } from "@/lib/utils/format";

export const metadata: Metadata = launchMetadata("insurance", {
  title: { absolute: `Car Insurance: New Policy & Renewal Quotes | ${SITE_NAME}` },
  description:
    "Renew your car insurance or buy a new policy. Compare third-party, comprehensive and own-damage cover, choose add-ons and get quotes on your dashboard.",
  alternates: { canonical: "/insurance" },
  openGraph: openGraph("/insurance"),
});

const PLATE_KINDS: PlateKind[] = [
  { service: "INSURANCE_RENEWAL", label: "Renewal", plateLabel: "Registration number" },
  { service: "INSURANCE_NEW", label: "New policy", plateLabel: "Registration (if allotted)" },
];

export default untilLaunch("insurance", InsurancePage);

function InsurancePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd(INSURANCE_FAQS)) }} />
      <FinanceHero
        crumb="Insurance"
        strap="Motor insurance · New policy & renewal"
        title={
          <>
            Cover that pays
            <br />
            when it <span className="text-accent">counts.</span>
          </>
        }
        lede="Tell us the number plate and whether it's a renewal or a new policy. We call you, put the quotes on your dashboard with every add-on priced separately, and send a payment link for the one you pick."
        points={INSURANCE_POINTS}
        aside={
          <div className="relative rounded-[1.75rem] bg-surface p-5 shadow-[0_30px_60px_-34px_rgba(0,0,0,0.35)] sm:p-6">
            <p className={cn(mono, "mb-4 flex justify-between text-muted")}>
              <span>Cover note</span>
              <span>Start here</span>
            </p>
            <PlateStart kinds={PLATE_KINDS} cta="Get insurance quotes" path="/insurance" />
            <p className="mt-4 text-xs text-muted">No number yet? Leave the plate empty and continue.</p>
            {/* rubber stamp, as on the landing page's receipt */}
            <div className="stamp pointer-events-none absolute right-0 -top-8 hidden h-24 w-24 rotate-[12deg] place-items-center rounded-full border-[3px] border-accent text-center text-accent sm:grid xl:-right-8" aria-hidden>
              <div className="grid h-[76px] w-[76px] place-items-center rounded-full border border-accent">
                <span className="font-mono text-[10px] font-bold uppercase leading-tight tracking-[0.12em]">
                  Quotes
                  <br />
                  <span className="text-[12px] tracking-[0.06em]">on your</span>
                  <br />
                  dashboard
                </span>
              </div>
            </div>
          </div>
        }
      />

      <Section id="cover" n="01" label="Cover" title="Three kinds of policy. One is the legal minimum." intro="What each type pays for. Most people choose comprehensive cover; third-party alone leaves your own car uncovered.">
        <CoverMatrix />
      </Section>

      <Section id="add-ons" n="02" label="Add-ons" title="Extras worth asking about." intro="Each add-on is priced separately on your quote, so you can see what it costs before you choose it.">
        <IndexList items={ADD_ONS} columns={2} />
        <p className="mt-4 text-xs text-muted">Availability and limits depend on the insurer and the age of your car.</p>
      </Section>

      <Section id="how-it-works" n="03" label="Process" title="From job card to policy in four steps.">
        <StepLine steps={INSURANCE_STEPS} />
      </Section>

      <Section id="documents" n="04" label="Documents" title="Keep these ready.">
        <DocChecklist groups={INSURANCE_DOCS} footnote="The insurer may ask for more, for example photos of the car after a lapse." />
      </Section>

      <Section id="book" n="05" label="Quote" title="Fill in the insurance card. We'll call you." intro="Renewal or new policy, your number and pincode. The number plate helps us quote faster.">
        <RequestForm services={INSURANCE_SERVICES} title="Insurance card" />
      </Section>

      <Section id="faq" n="06" label="Notes" title="Questions about car insurance.">
        <FaqNotes faqs={INSURANCE_FAQS} />
      </Section>
      <div className="h-10" />
    </>
  );
}
