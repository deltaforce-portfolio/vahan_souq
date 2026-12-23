import type { Metadata } from "next";
import { AccountSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "My account" };

export default function Page() {
  return <AccountSection />;
}
