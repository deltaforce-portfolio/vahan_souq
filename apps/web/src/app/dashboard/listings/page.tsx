import type { Metadata } from "next";
import { ListingsSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Listings" };

export default function Page() {
  return <ListingsSection />;
}
