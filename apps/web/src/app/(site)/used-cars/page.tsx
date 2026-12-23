import type { Metadata } from "next";
import { openGraph } from "@/lib/config/site";
import { Suspense } from "react";
import { ListingClient, ListingFirstPaint } from "@/components/listing/listing-client";
import { getListingFirstPage } from "@/lib/api/server-api";
import { ListingSkeleton } from "@/components/common/feedback/page-loader";
import { launchMetadata, untilLaunch } from "@/components/coming-soon/coming-soon";

// Filtered views (?brandIds=…, ?fuelTypes=…) all point their canonical at /used-cars: the static HTML is the same for
// every query, and indexable landing pages for cities live at /used-cars/[city].
export const metadata: Metadata = launchMetadata("buy", {
  title: "Used Cars for Sale in India – Inspected & Certified",
  description: "Search used cars by budget, brand, city, fuel and transmission. Engineer-inspected cars from verified dealers, with EMI estimates and direct dealer contact.",
  alternates: { canonical: "/used-cars" },
  openGraph: openGraph("/used-cars"),
});

const PAGE_SIZE = 12;

/**
 * Filters live in the URL, which only the browser knows, so the prerendered HTML holds the unfiltered first page. A visitor
 * arriving with filters gets the skeleton instead (the inline script swaps them before paint), never the wrong cars.
 */
const SWAP_IF_FILTERED = `if(location.search){var s=document.currentScript,k=s.previousElementSibling;k.hidden=false;k.previousElementSibling.hidden=true}`;

export default untilLaunch("buy", UsedCarsPage);

async function UsedCarsPage() {
  const first = await getListingFirstPage(PAGE_SIZE);
  return (
    <Suspense
      fallback={
        <>
          <div><ListingFirstPaint first={first} /></div>
          <div hidden><ListingSkeleton /></div>
          <script dangerouslySetInnerHTML={{ __html: SWAP_IF_FILTERED }} />
        </>
      }
    >
      <ListingClient first={first} />
    </Suspense>
  );
}
