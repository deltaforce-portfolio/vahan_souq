import type { Metadata } from "next";
import { SavedSection } from "@/components/dashboard/sections";

export const metadata: Metadata = { title: "Saved cars" };

export default function Page() {
  return <SavedSection />;
}
