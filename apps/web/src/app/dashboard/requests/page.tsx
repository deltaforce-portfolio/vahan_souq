import type { Metadata } from "next";
import { RequestsSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Call-back requests" };

export default function Page() {
  return <RequestsSection />;
}
