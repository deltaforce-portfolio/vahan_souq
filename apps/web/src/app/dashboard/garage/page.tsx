import type { Metadata } from "next";
import { GarageSection } from "@/components/dashboard/extras/garage";

export const metadata: Metadata = { title: "My garage" };

export default function Page() {
  return <GarageSection />;
}
