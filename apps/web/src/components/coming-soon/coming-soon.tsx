/**
 * What the pages that open after launch show until then (see lib/config/launch.ts): the error page's layout with a drawing
 * of their own. A page opts in with one line, `export default untilLaunch("buy", Page)`, and keeps its code for later.
 */
import type { Metadata } from "next";
import type { ComponentType } from "react";
import { ClipboardCheck, FileText } from "lucide-react";
import { Ink, OhNoo, SketchLink } from "@/components/common/feedback/oh-noo";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { openGraph } from "@/lib/config/site";
import { asset } from "@/lib/utils/asset";

/** Black drawings on transparency, so they turn white in the dark theme. `ratio` is the file's width / height. */
const ART = {
  buying: "1400 / 614",
  selling: "1400 / 678",
  loans: "1400 / 644",
  insurance: "1400 / 733",
};

const TOPICS = {
  buy: { path: "/marketplace", name: "Buy a car", art: "buying", message: "Soon you’ll browse used cars here, with the 260-point report on every IQ Certified one. It opens after our launch." },
  sell: { path: "/sell", name: "Sell your car", art: "selling", message: "Soon you’ll get a price estimate for your car and list it here for verified buyers. It opens after our launch." },
  dealer: { path: "/become-dealer", name: "For dealers", art: "selling", message: "Soon you’ll list your stock, certify cars and answer enquiries from one dashboard. Dealer accounts open after our launch." },
  loans: { path: "/loans", name: "Car loans", art: "loans", message: "Soon you’ll estimate your EMI, see what you could borrow and apply here. It opens after our launch." },
  insurance: { path: "/insurance", name: "Car insurance", art: "insurance", message: "Soon you’ll renew your policy or get quotes for a new one here. It opens after our launch." },
} satisfies Record<string, { path: string; name: string; art: keyof typeof ART; message: string }>;

export type SoonTopic = keyof typeof TOPICS;

export function ComingSoon({ topic }: { topic: SoonTopic }) {
  const { name, message, art } = TOPICS[topic];
  return (
    <OhNoo
      eyebrow={name}
      title="Coming soon!"
      titleSize="text-[clamp(2.5rem,11.5vw,7rem)]"
      message={message}
      scene={
        <div className="mt-10 w-full max-w-3xl select-none sm:mt-12" aria-hidden>
          <Ink src={asset(`/illustrations/coming-soon-${art}.webp`)} ratio={ART[art]} />
        </div>
      }
    >
      <SketchLink href="/book" tone="primary">
        <ClipboardCheck className="h-4 w-4" aria-hidden /> Book an inspection
      </SketchLink>
      <SketchLink href="/sample-report">
        <FileText className="h-4 w-4" aria-hidden /> See a sample report
      </SketchLink>
    </OhNoo>
  );
}

/** The page once it is open; "Coming soon" until then. */
export function untilLaunch<P extends object>(topic: SoonTopic, Page: ComponentType<P>): ComponentType<P> {
  if (ALL_SERVICES_LIVE) return Page;
  return function ComingSoonPage() {
    return <ComingSoon topic={topic} />;
  };
}

/** Until launch: a title that says so, and no search indexing, because there is nothing on the page to find yet. */
export function comingSoonMetadata(topic: SoonTopic): Metadata {
  const { path, name, message: description } = TOPICS[topic];
  const title = `${name}: Coming Soon`;
  return { title, description, robots: { index: false, follow: true }, openGraph: openGraph(path, { title, description }) };
}

export const launchMetadata = (topic: SoonTopic, live: Metadata): Metadata => (ALL_SERVICES_LIVE ? live : comingSoonMetadata(topic));
