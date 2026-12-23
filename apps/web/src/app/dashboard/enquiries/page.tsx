import type { Metadata } from "next";
import { EnquiriesSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "My enquiries" };

export default function Page() {
  return <EnquiriesSection />;
}
