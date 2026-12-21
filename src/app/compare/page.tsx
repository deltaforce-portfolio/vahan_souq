import type { Metadata } from "next";
import { CompareClient } from "@/components/compare/compare-client";

// The comparison is built in the browser from the visitor's own picks, so the page has no content of its own to index.
export const metadata: Metadata = {
  title: "Compare used cars",
  description: "Compare used cars side by side: price, specs, features and inspection.",
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return <CompareClient />;
}
