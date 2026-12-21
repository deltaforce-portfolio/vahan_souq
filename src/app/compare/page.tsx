import type { Metadata } from "next";
import { CompareClient } from "@/components/compare/compare-client";

export const metadata: Metadata = { title: "Compare cars", description: "Compare used cars side by side: price, specs, features and inspection." };

export default function ComparePage() {
  return <CompareClient />;
}
