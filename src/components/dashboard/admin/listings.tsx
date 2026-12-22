"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Check, Search, X } from "lucide-react";
import { useState } from "react";
import { api, qs } from "@/lib/api/api";
import type { Paginated } from "@/lib/types";
import { carHref, formatPriceShort } from "@/lib/utils/format";
import { Alert, Badge, Button, Input } from "../../common/ui";
import { askReason, Empty, FilterTabs, fmtDate, Panel, PanelLink, pretty, statusTone } from "../common";
import { useAdminAction } from "./shared";

interface QueueRow {
  id: string; title: string; slug: string; expectedPrice: number | null; submittedAt: string | null; status: string; dealer: { businessName: string }; city: { name: string; slug: string } | null;
  /** Set when the dealer edited and resubmitted a car that was sent back: the reason it was sent back. */
  previousRejection?: string | null;
}
interface CarRow extends QueueRow { rejectionReason: string | null; leads: number }

const PUBLIC = ["LIVE", "BOOKED"];

/** Cars dealers have submitted, waiting to be published or sent back. Also shown (shortened) on the overview. */
export function ApprovalQueue({ limit }: { limit?: number }) {
  const queue = useQuery({ queryKey: ["admin", "approval-queue", limit], queryFn: () => api<Paginated<QueueRow>>(`/admin/vehicles/approval-queue?pageSize=${limit ?? 50}`) });
  const approve = useAdminAction((id: string) => ({ path: `/admin/vehicles/${id}/approve` }));
  const reject = useAdminAction(({ id, reason }: { id: string; reason: string }) => ({ path: `/admin/vehicles/${id}/reject`, json: { reason } }));
  const error = approve.error ?? reject.error;
  const more = limit && queue.data && queue.data.total > queue.data.items.length;
  return (
    <Panel title="Waiting for approval" action={limit ? <PanelLink href="/dashboard/listings">All listings</PanelLink> : undefined}>
      {error && <div className="p-3"><Alert>{error}</Alert></div>}
      {queue.data?.items.length ? (
        <ul className="divide-y divide-border">
          {queue.data.items.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {v.title}
                  {v.previousRejection && <Badge tone="accent" className="ml-2 align-middle">Resubmitted</Badge>}
                </p>
                <p className="text-xs text-muted">{v.dealer.businessName} · {formatPriceShort(v.expectedPrice)}{v.city ? ` · ${v.city.name}` : ""}{v.submittedAt ? ` · submitted ${fmtDate(v.submittedAt)}` : ""}</p>
                {v.previousRejection && <p className="mt-0.5 text-xs text-muted">Sent back last time: &ldquo;{v.previousRejection}&rdquo;. Check it&apos;s been fixed.</p>}
              </div>
              <Button size="sm" onClick={() => approve.mutate(v.id)} loading={approve.isPending && approve.variables === v.id}><Check className="h-4 w-4" aria-hidden />Publish</Button>
              <Button size="sm" variant="outline" onClick={() => { const reason = askReason(`Why are you sending back ${v.title}?`); if (reason) reject.mutate({ id: v.id, reason }); }}>
                <X className="h-4 w-4" aria-hidden />Send back
              </Button>
            </li>
          ))}
          {more && <li className="px-4 py-2 text-xs text-muted">and {queue.data!.total - queue.data!.items.length} more</li>}
        </ul>
      ) : (
        <Empty>{queue.isLoading ? "Loading…" : "No cars waiting for approval."}</Empty>
      )}
    </Panel>
  );
}

const STATUSES = ["", "LIVE", "PENDING_APPROVAL", "BOOKED", "SOLD", "REJECTED"];

export function AdminListings() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const cars = useQuery({
    queryKey: ["admin", "vehicles", status, q],
    queryFn: () => api<Paginated<CarRow>>(`/admin/vehicles${qs({ status, q: q.trim(), pageSize: 100 })}`),
    placeholderData: (prev) => prev,
  });
  const takeDown = useAdminAction(({ id, reason }: { id: string; reason: string }) => ({ path: `/admin/vehicles/${id}/reject`, json: { reason } }));
  const republish = useAdminAction((id: string) => ({ path: `/admin/vehicles/${id}/approve` }));
  const error = takeDown.error ?? republish.error;

  return (
    <div className="space-y-6">
      <ApprovalQueue />
      <Panel title={`All listings${cars.data ? ` (${cars.data.total})` : ""}`}>
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
          <FilterTabs value={status} onChange={setStatus} options={STATUSES.map((s) => ({ value: s, label: s ? pretty(s) : "All" }))} />
          <label className="relative ml-auto w-full sm:w-64">
            <span className="sr-only">Search listings</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Car or dealer" className="pl-9" />
          </label>
        </div>
        {error && <div className="p-3"><Alert>{error}</Alert></div>}
        {cars.data?.items.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-background/60 text-left text-xs text-muted">
                <tr>
                  <th className="px-4 py-2 font-medium">Car</th>
                  <th className="px-4 py-2 font-medium">Dealer</th>
                  <th className="px-4 py-2 font-medium">Price</th>
                  <th className="px-4 py-2 font-medium">Leads</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cars.data.items.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      {PUBLIC.includes(c.status) && c.city ? <Link href={carHref({ slug: c.slug, city: c.city })} className="font-medium hover:underline">{c.title}</Link> : <span className="font-medium">{c.title}</span>}
                      <p className="text-xs text-muted">{c.city?.name ?? ""}{c.rejectionReason && c.status === "REJECTED" ? ` · ${c.rejectionReason}` : ""}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{c.dealer.businessName}</td>
                    <td className="px-4 py-3">{formatPriceShort(c.expectedPrice)}</td>
                    <td className="px-4 py-3">{c.leads}</td>
                    <td className="px-4 py-3"><Badge tone={statusTone(c.status)}>{pretty(c.status)}</Badge></td>
                    <td className="px-4 py-3 text-right">
                      {c.status === "LIVE" && (
                        <Button size="sm" variant="outline" onClick={() => { const reason = askReason(`Why are you taking down ${c.title}?`); if (reason) takeDown.mutate({ id: c.id, reason }); }}>Take down</Button>
                      )}
                      {c.status === "REJECTED" && <Button size="sm" variant="outline" onClick={() => republish.mutate(c.id)} loading={republish.isPending && republish.variables === c.id}>Publish</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{cars.isLoading ? "Loading…" : "No listings match."}</Empty>
        )}
      </Panel>
    </div>
  );
}
