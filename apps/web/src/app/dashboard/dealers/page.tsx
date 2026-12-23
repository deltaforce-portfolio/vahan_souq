import type { Metadata } from "next";
import { DealersSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Dealers" };

export default function Page() {
  return <DealersSection />;
}
