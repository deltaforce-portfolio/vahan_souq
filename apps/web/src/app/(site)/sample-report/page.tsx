import type { Metadata } from "next";
import { Checklist, NextSteps, ObdScan, PaintReport, ReportHero, ReportNav, RoadTest, Summary, Tyres, Watermark } from "@/components/sample-report/sections";
import { SITE_NAME, openGraph } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Sample 260-Point Car Inspection Report | ${SITE_NAME}` },
  description:
    "See a sample 260-point inspection report before you book: verdict, checklist, paint depth, OBD-II scan, tyres, brakes and road test. Not a real car.",
  alternates: { canonical: "/sample-report" },
  openGraph: openGraph("/sample-report"),
};

export default function SampleReportPage() {
  return (
    <div className="report">
      <Watermark />
      <ReportHero />
      <ReportNav />
      <Summary />
      <Checklist />
      <PaintReport />
      <ObdScan />
      <Tyres />
      <RoadTest />
      <NextSteps />
      <div className="h-10" />
    </div>
  );
}
