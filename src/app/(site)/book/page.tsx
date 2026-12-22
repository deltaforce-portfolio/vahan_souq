import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/booking-flow";
import { FinanceHero, Section, StepLine } from "@/components/finance/sections";
import { CHECKPOINTS, TRACK } from "@/components/landing/content";
import { SITE_NAME } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Book a 260-Point Car Inspection (PDI) Online | ${SITE_NAME}` },
  description: `Book a ${CHECKPOINTS}-point Pre-Delivery Inspection for a new or used car: choose the car, the place and a time slot, then follow the engineer and the report from your dashboard.`,
  alternates: { canonical: "/book" },
  openGraph: { url: "/book" },
};

export default function BookPage() {
  return (
    <>
      <FinanceHero
        form={`PDI-${CHECKPOINTS}`}
        strap="Book online · New & used cars"
        title={
          <>
            Pick a slot.
            <br />
            We bring <span className="text-accent">{CHECKPOINTS}</span> checks.
          </>
        }
        lede="Tell us the car, where it is and when suits you. An engineer inspects it before you pay the seller or take delivery, and you follow every step from your dashboard."
        points={["New car at the showroom or stockyard", "Used car wherever the seller has it", "Free cancellation until an engineer is assigned", "Report on your dashboard after quality review"]}
        aside={
          <div className="rounded-[1.75rem] bg-surface p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Not sure what you get?</p>
            <p className="mt-3 text-lg font-medium">See a full sample report before you book.</p>
            <Link href="/sample-report" className="mt-4 inline-flex h-11 items-center rounded-full border border-foreground/20 px-5 text-sm font-semibold transition-colors hover:border-foreground">
              Open the sample report
            </Link>
          </div>
        }
      />
      <Section id="book" n="01" label="Booking" title="Fill in the booking card.">
        <Suspense fallback={<div className="h-[36rem] rounded-[1.75rem] bg-surface" />}>
          <BookingFlow />
        </Suspense>
      </Section>
      <Section id="how-it-works" n="02" label="After you book" title="From booking to report, one status line.">
        <StepLine steps={TRACK.map(({ code, title, body }) => ({ code, title, body }))} />
      </Section>
      <div className="h-10" />
    </>
  );
}
