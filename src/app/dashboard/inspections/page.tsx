import type { Metadata } from "next";
import { InspectionsSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Inspections" };

export default function Page() {
  return <InspectionsSection />;
}
