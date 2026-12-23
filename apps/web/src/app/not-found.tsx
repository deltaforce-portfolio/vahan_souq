import { ArrowLeft, ClipboardCheck, Search } from "lucide-react";
import { OhNoo, SketchLink } from "@/components/common/feedback/oh-noo";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import SiteLayout from "./(site)/layout";

/** Sits above the route groups (unknown URLs, notFound() on a car page), so it brings the site's header and footer itself. */
export default function NotFound() {
  return (
    <SiteLayout>
      <OhNoo message={ALL_SERVICES_LIVE ? "This page drove off without us. The car may have been sold, or the link isn’t right." : "This page drove off without us. It may have moved, or the link isn’t right."}>
        {ALL_SERVICES_LIVE ? (
          <SketchLink href="/used-cars" tone="primary">
            <Search className="h-4 w-4" aria-hidden /> Browse cars
          </SketchLink>
        ) : (
          <SketchLink href="/book" tone="primary">
            <ClipboardCheck className="h-4 w-4" aria-hidden /> Book an inspection
          </SketchLink>
        )}
        <SketchLink href="/">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back home
        </SketchLink>
      </OhNoo>
    </SiteLayout>
  );
}
