import type { Metadata } from "next";
import { Checklist, NextSteps, ObdScan, PaintReport, ReportHero, RoadTest, Summary, Tyres, Watermark } from "@/components/sample-report/sections";
import { SITE_NAME } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Sample 260-Point Car Inspection Report | ${SITE_NAME}` },
  description:
    "See a sample Vahan Souq 260-point Pre-Delivery Inspection report before you book: verdict, checklist by module, paint-depth readings, OBD-II scan, tyres, brakes and road test. Illustrative readings, not a real car.",
  alternates: { canonical: "/sample-report" },
  openGraph: { url: "/sample-report" },
};

export default function SampleReportPage() {
  return (
    <>
      <Watermark />
      <ReportHero />
      <Summary />
      <Checklist />
      <PaintReport />
      <ObdScan />
      <Tyres />
      <RoadTest />
      <NextSteps />
      <div className="h-10" />
    </>
  );
}
