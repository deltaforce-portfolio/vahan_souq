import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";
import { SITE_NAME } from "@/lib/config/site";

/** The signed-in area has its own shell (sidebar menu per role) instead of the public site's header and footer. */
export const metadata: Metadata = { title: { default: `Dashboard | ${SITE_NAME}`, template: `%s · Dashboard | ${SITE_NAME}` }, robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
