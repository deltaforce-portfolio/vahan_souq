import { CompareTray } from "@/components/compare/compare-tray";
import { BottomNav } from "@/components/layout/bottom-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

/** The public site: header, footer, mobile bottom nav and compare tray. The dashboard has its own shell. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pb-[5.25rem] md:pb-0">
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="no-focus-ring flex-1 scroll-mt-24">{children}</main>
      <SiteFooter />
      {ALL_SERVICES_LIVE && <CompareTray />}
      <BottomNav />
    </div>
  );
}
