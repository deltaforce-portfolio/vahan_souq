import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { DocChecklist, FaqNotes, FinanceHero, IndexList, Section, StepLine, faqJsonLd } from "@/components/finance/sections";
import { LoanCalculator } from "@/components/finance/loan-calculator";
import { EligibilityChecker } from "@/components/finance/eligibility";
import { LOAN_CHECKS, LOAN_DOCS, LOAN_FAQS, LOAN_POINTS, LOAN_SERVICES, LOAN_STEPS } from "@/components/finance/content";
import { RequestForm } from "@/components/landing/request-form";
import { SITE_NAME, jsonLd, openGraph } from "@/lib/config/site";
import { launchMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

export const metadata: Metadata = launchMetadata("loans", {
  title: { absolute: `Car Loans for New & Used Cars, EMI Calculator | ${SITE_NAME}` },
  description:
    "Request a new or used car loan: estimate your EMI, check eligibility before the paperwork, upload documents once and track it on your dashboard.",
  alternates: { canonical: "/loans" },
  openGraph: openGraph("/loans"),
});

export default untilLaunch("loans", LoansPage);

function LoansPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd(LOAN_FAQS)) }} />
      <FinanceHero
        crumb="Loans"
        strap="Car loans · New & used cars"
        title={
          <>
            Finance the car,
            <br />
            <span className="text-accent">not</span> the surprises.
          </>
        }
        lede="Work out what the car really costs you each month, then ask for the loan. We check your eligibility first, you upload your documents once, and the application status stays on your dashboard until the lender decides."
        points={LOAN_POINTS}
        aside={
          <Suspense>
            <LoanCalculator />
          </Suspense>
        }
      />

      <Section id="eligibility" n="01" label="Budget" title="How much could you borrow?" intro="Start from your take-home pay and the EMIs you already pay, then see cars in that budget.">
        <EligibilityChecker />
      </Section>

      <Section id="how-it-works" n="02" label="Process" title="From job card to the lender's decision." intro="One status line, from the call back to the lender's answer. You can see each step from your dashboard.">
        <StepLine steps={LOAN_STEPS} />
      </Section>

      <Section id="documents" n="03" label="Documents" title="Keep these ready." intro="Usually asked for. You upload them once, from your dashboard.">
        <DocChecklist groups={LOAN_DOCS} footnote="The lender decides the final list and may ask for more." />
      </Section>

      <Section id="before-you-sign" n="04" label="Checks" title="Four things to read before you sign.">
        <IndexList items={LOAN_CHECKS} columns={2} />
        <Link href="/book?service=PDI_USED" className="group mt-8 inline-flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.16em]">
          Financing a used car? Inspect it first
          <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </Link>
      </Section>

      <Section id="book" n="05" label="Apply" title="Fill in the loan card. We'll call you." intro="Pick a new or used car loan, leave your number, and we take it from there.">
        <RequestForm services={LOAN_SERVICES} title="Loan card" />
      </Section>

      <Section id="faq" n="06" label="Notes" title="Questions about car loans.">
        <FaqNotes faqs={LOAN_FAQS} />
      </Section>
      <div className="h-10" />
    </>
  );
}
