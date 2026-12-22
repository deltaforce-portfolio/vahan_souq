"use client";
import { useAuth } from "@/lib/store/auth-store";
import { Alert } from "../../common/ui";
import { Kpis } from "../common";
import { useReportDash } from "../shell";
import { AdminDealers } from "./dealers";
import { AdminRequests } from "./lists";
import { ApprovalQueue } from "./listings";
import { AdminBookings } from "../extras/bookings";
import { FeatureRequests } from "../extras/performance";

/** Admin home: the numbers, then the three queues that need someone today. Each links to its full section. */
export function AdminOverview() {
  const user = useAuth((s) => s.user)!;
  const dash = useReportDash(user.role);
  const d = dash.data;
  return (
    <div className="space-y-6">
      {!user.totpEnabled && <Alert tone="info">Two-factor authentication is required for admins. The set-up screen is coming next (POST /auth/2fa/setup).</Alert>}
      <Kpis
        loading={dash.isLoading}
        items={[
          { label: "Cars to approve", value: d?.pending, tone: "warn", href: "/dashboard/listings" },
          { label: "Dealers awaiting KYC", value: d?.pendingDealers, tone: "warn", href: "/dashboard/dealers" },
          { label: "New call-backs", value: d?.newRequests, tone: "warn", href: "/dashboard/requests" },
          { label: "Leads today", value: d?.leadsToday, href: "/dashboard/leads" },
          { label: "Open inspections", value: d?.openInspections, href: "/dashboard/inspections" },
          { label: "Live cars", value: d?.live, href: "/dashboard/listings" },
          { label: "Sold", value: d?.sold },
          { label: "Total cars", value: d?.totalCars },
          { label: "Active dealers", value: d?.activeDealers, href: "/dashboard/dealers" },
          { label: "Leads not attended", value: d?.slaBreached, tone: "warn" },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <ApprovalQueue limit={5} />
        <AdminDealers status="PENDING_KYC" limit={5} />
      </div>
      <AdminBookings limit={5} />
      <FeatureRequests />
      <AdminRequests limit={5} />
    </div>
  );
}
