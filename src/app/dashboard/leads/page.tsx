import type { Metadata } from "next";
import { LeadsSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Leads" };

export default function Page() {
  return <LeadsSection />;
}
