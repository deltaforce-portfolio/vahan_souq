import type { Metadata } from "next";
import { PlanSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Plan & KYC" };

export default function Page() {
  return <PlanSection />;
}
