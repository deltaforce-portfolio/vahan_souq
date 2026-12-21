import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingClient } from "@/components/listing/listing-client";
import { ListingSkeleton } from "@/components/page-loader";

export const metadata: Metadata = { title: "Used cars for sale", description: "Search inspected used cars by brand, budget, city, fuel and more." };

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
