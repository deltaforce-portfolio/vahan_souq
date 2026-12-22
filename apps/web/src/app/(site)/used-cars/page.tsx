import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingClient } from "@/components/listing/listing-client";
import { ListingSkeleton } from "@/components/common/feedback/page-loader";

// Filtered views (?brandIds=…, ?fuelTypes=…) all point their canonical at /used-cars: the static HTML is the same for
// every query, and indexable landing pages for cities live at /used-cars/[city].
export const metadata: Metadata = {
  title: "Used Cars for Sale in India – Inspected & Certified",
  description: "Search used cars by budget, brand, city, fuel and transmission. Engineer-inspected cars from verified dealers, with EMI estimates and direct dealer contact.",
  alternates: { canonical: "/used-cars" },
  openGraph: { url: "/used-cars" },
};

function ListingFallback() {
  return <ListingSkeleton />;
}

export default function UsedCarsPage() {
  return (
    <Suspense fallback={<ListingFallback />}>
      <ListingClient />
    </Suspense>
  );
}
