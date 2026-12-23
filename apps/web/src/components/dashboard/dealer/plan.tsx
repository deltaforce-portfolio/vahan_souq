"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/api";
import { cn } from "@/lib/utils/format";
import { Badge, Skeleton } from "../../common/ui";
import { fmtDate, Panel, pretty, statusTone } from "../common";
import { DealerStatusAlert, useDealerMe, useSubscription } from "./shared";

interface Plan { id: string; name: string; listingLimit: number }

export function DealerPlan() {
  const me = useDealerMe();
  const sub = useSubscription();
  const plans = useQuery({ queryKey: ["plans"], queryFn: () => api<Plan[]>("/plans"), staleTime: Infinity });
  const dealer = me.data?.dealer;
  const s = sub.data;
  const pct = s && s.listingLimit ? Math.min(100, Math.round((s.listingsUsed / s.listingLimit) * 100)) : 0;

  return (
    <div className="space-y-6">
      <DealerStatusAlert />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Business & KYC">
          {dealer ? (
            <dl className="divide-y divide-border text-sm">
              <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Business</dt><dd className="font-medium">{dealer.businessName}</dd></div>
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">KYC status</dt><dd><Badge tone={statusTone(dealer.status)}>{pretty(dealer.status)}</Badge></dd></div>
            </dl>
          ) : (
            <div className="p-4"><Skeleton className="h-16 w-full" /></div>
          )}
          <p className="border-t border-border px-4 py-2 text-xs text-muted">Uploading KYC documents (GST certificate, trade licence, ID proof) is the next build step.</p>
        </Panel>

        <Panel title="Subscription">
          {s ? (
            <div className="space-y-3 p-4 text-sm">
              {s.subscription ? (
                <p><span className="font-semibold">{s.subscription.plan.name} plan</span> <span className="text-muted">· renews {fmtDate(s.subscription.endsAt)}</span></p>
              ) : (
                <p className="text-muted">No active plan. A plan is assigned when your KYC is approved.</p>
              )}
              <div>
                <div className="flex justify-between text-xs text-muted"><span>Listings used</span><span>{s.listingsUsed} of {s.listingLimit}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-background" role="progressbar" aria-valuenow={s.listingsUsed} aria-valuemin={0} aria-valuemax={s.listingLimit} aria-label="Listings used">
                  <div className={cn("h-full rounded-full", pct >= 90 ? "bg-danger" : "bg-accent")} style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4"><Skeleton className="h-16 w-full" /></div>
          )}
        </Panel>
      </div>

      <Panel title="Plans">
        <ul className="grid gap-3 p-4 sm:grid-cols-3">
          {plans.data?.map((p) => {
            const current = s?.subscription?.plan.name === p.name;
            return (
              <li key={p.id} className={cn("rounded-xl border p-4", current ? "border-foreground" : "border-border")}>
                <p className="font-semibold">{p.name}</p>
                <p className="mt-1 text-sm text-muted">Up to {p.listingLimit} live cars</p>
                {current && <Badge tone="success" className="mt-3">Current plan</Badge>}
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border px-4 py-2 text-xs text-muted">To change plans, contact your Vahan Souq account manager. Online upgrades are a later build step.</p>
      </Panel>
    </div>
  );
}
