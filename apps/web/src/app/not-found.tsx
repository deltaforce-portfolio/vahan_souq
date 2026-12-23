import { ArrowLeft, Search } from "lucide-react";
import { OhNoo, SketchLink } from "@/components/common/feedback/oh-noo";
import SiteLayout from "./(site)/layout";

/** Sits above the route groups (unknown URLs, notFound() on a car page), so it brings the site's header and footer itself. */
export default function NotFound() {
  return (
    <SiteLayout>
      <OhNoo message="This page drove off without us. The car may have been sold, or the link isn’t right.">
        <SketchLink href="/used-cars" tone="primary">
          <Search className="h-4 w-4" aria-hidden /> Browse cars
        </SketchLink>
        <SketchLink href="/">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back home
        </SketchLink>
      </OhNoo>
    </SiteLayout>
  );
}
