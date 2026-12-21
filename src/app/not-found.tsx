import { ArrowLeft, Search } from "lucide-react";
import { OhNoo, SketchLink } from "@/components/oh-noo";

export default function NotFound() {
  return (
    <OhNoo message="This page drove off without us. The car may have been sold, or the link isn’t right.">
      <SketchLink href="/used-cars" tone="primary">
        <Search className="h-4 w-4" aria-hidden /> Browse cars
      </SketchLink>
      <SketchLink href="/">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back home
      </SketchLink>
    </OhNoo>
  );
}
