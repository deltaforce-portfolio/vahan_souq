"use client";
/**
 * Dealer: how each live listing is doing (views, enquiries, leads waiting) and a way to ask for featured
 * placement. Admin: the queue of those requests. Featuring has no price in the demo; the team decides.
 */
import Link from "next/link";
import { Eye, MessageSquare, Sparkles } from "lucide-react";
import { useFeatureRequests, usePerformance } from "@/lib/api/extras";
import { carHref, formatPriceShort } from "@/lib/utils/format";
import { Alert, Badge, buttonClass } from "../../common/ui";
import { useAdminAction } from "../admin/shared";
import { Empty, fmtDate, Panel } from "../common";
import { useDealerAction } from "../dealer/shared";

export function ListingPerformance() {
  const perf = usePerformance();
  const ask = useDealerAction((id: string) => ({ path: `/vehicles/${id}/feature-request` }));
  const rows = [...(perf.data ?? [])].sort((a, b) => b.views - a.views || b.leads - a.leads);
  return (
    <Panel title="How your cars are doing">
      {(perf.error || ask.error) && <div className="p-3"><Alert>{perf.error?.message ?? ask.error}</Alert></div>}
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-b border-border text-left text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Car</th>
                <th scope="col" className="px-2 py-2 font-medium"><span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" aria-hidden />Views</span></th>
                <th scope="col" className="px-2 py-2 font-medium"><span className="inline-flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" aria-hidden />Enquiries</span></th>
                <th scope="col" className="px-2 py-2 font-medium">Enquiry rate</th>
                <th scope="col" className="px-4 py-2 font-medium">Featured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    {r.status === "LIVE" ? <Link href={carHref(r)} className="font-medium hover:underline">{r.title}</Link> : <span className="font-medium">{r.title}</span>}
                    <span className="block text-xs text-muted">
                      {r.status === "LIVE" ? "Live" : r.status.replace(/_/g, " ").toLowerCase()}
                      {r.lastLeadAt && ` · last enquiry ${fmtDate(r.lastLeadAt)}`}
                    </span>
                  </td>
                  <td className="px-2 py-3 tabular-nums">{r.views}</td>
                  <td className="px-2 py-3 tabular-nums">
                    {r.leads}
                    {r.newLeads > 0 && <Badge tone="warning" className="ml-2">{r.newLeads} waiting</Badge>}
                  </td>
                  <td className="px-2 py-3 tabular-nums text-muted">{r.views ? `${Math.round((r.leads / r.views) * 100)}%` : "—"}</td>
                  <td className="px-4 py-3">
                    {r.isFeatured ? (
                      <Badge tone="success"><Sparkles className="h-3 w-3" aria-hidden />Featured</Badge>
                    ) : r.featureRequest?.status === "PENDING" ? (
                      <Badge tone="warning">Requested</Badge>
                    ) : r.status === "LIVE" ? (
                      <button className={buttonClass("outline", "sm")} disabled={ask.isPending} onClick={() => ask.mutate(r.id)}>
                        {r.featureRequest?.status === "REJECTED" ? "Ask again" : "Ask to feature"}
                      </button>
                    ) : (
                      <span className="text-xs text-muted">Live cars only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>{perf.isLoading ? "Loading…" : "Add a car to see how many buyers view and enquire on it."}</Empty>
      )}
      <p className="border-t border-border px-4 py-2 text-xs text-muted">Views count each time a buyer opens the car page. Featured cars appear in the marketplace&apos;s featured rail once our team approves them.</p>
    </Panel>
  );
}

export function FeatureRequests() {
  const reqs = useFeatureRequests();
  const decide = useAdminAction(({ id, ok }: { id: string; ok: boolean }) => ({ path: `/admin/feature-requests/${id}/${ok ? "approve" : "reject"}` }));
  const rows = reqs.data ?? [];
  if (!rows.length && !reqs.error) return null;
  return (
    <Panel title="Featured placement requests">
      {(reqs.error || decide.error) && <div className="p-3"><Alert>{reqs.error?.message ?? decide.error}</Alert></div>}
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              {r.car ? <Link href={carHref(r.car)} className="font-medium hover:underline">{r.car.title}</Link> : <span className="font-medium">Car removed</span>}
              <p className="text-xs text-muted">{[r.dealer?.businessName, r.car?.city?.name, r.car?.expectedPrice ? formatPriceShort(r.car.expectedPrice) : null, `asked ${fmtDate(r.createdAt)}`].filter(Boolean).join(" · ")}</p>
            </div>
            <button className={buttonClass("primary", "sm")} disabled={decide.isPending} onClick={() => decide.mutate({ id: r.id, ok: true })}>Feature it</button>
            <button className={buttonClass("outline", "sm")} disabled={decide.isPending} onClick={() => decide.mutate({ id: r.id, ok: false })}>Decline</button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
