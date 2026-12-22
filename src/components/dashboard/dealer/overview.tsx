"use client";
import { useAuth } from "@/lib/store/auth-store";
import { Kpis } from "../common";
import { useReportDash } from "../shell";
import { DealerInventory } from "./inventory";
import { DealerLeads } from "./leads";
import { DealerStatusAlert, useSubscription } from "./shared";
import { ListingPerformance } from "../extras/performance";

export function DealerOverview() {
  const role = useAuth((s) => s.user?.role);
  const dash = useReportDash(role);
  const sub = useSubscription().data;
  const d = dash.data;
  return (
    <div className="space-y-6">
      <DealerStatusAlert />
      <Kpis
        loading={dash.isLoading}
        items={[
          { label: "New leads", value: d?.newLeads, tone: "warn", href: "/dashboard/leads" },
          { label: "Live cars", value: d?.live, href: "/dashboard/listings" },
          { label: "Awaiting approval", value: d?.pending, href: "/dashboard/listings" },
          { label: "Sold", value: d?.sold },
          { label: "Listings used", value: sub ? `${sub.listingsUsed}/${sub.listingLimit}` : undefined, href: "/dashboard/plan" },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <DealerLeads limit={5} />
        <DealerInventory limit={5} />
      </div>
      <ListingPerformance />
    </div>
  );
}
