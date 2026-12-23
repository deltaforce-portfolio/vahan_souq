"use client";
import { useQuery } from "@tanstack/react-query";
import { Ban, Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { api, qs } from "@/lib/api/api";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Button, Dropdown } from "../../common/ui";
import { askReason, Empty, FilterTabs, fmtDate, Panel, PanelLink, pretty, statusTone } from "../common";
import { useAdminAction } from "./shared";

interface DealerRow { id: string; businessName: string; status: string; gstNumber: string | null; createdAt: string; user: { name: string; phone: string }; city: { name: string } | null }
interface Plan { id: string; name: string; listingLimit: number }

const STATUSES = ["", "PENDING_KYC", "ACTIVE", "SUSPENDED", "REJECTED"];

/**
 * Dealer list with the actions each status allows: approve (with a plan) or reject a KYC submission,
 * suspend an active dealer (their cars leave the site), re-activate a suspended one.
 */
export function AdminDealers({ status: fixedStatus, limit }: { status?: string; limit?: number }) {
  const [filter, setFilter] = useState("PENDING_KYC");
  const status = fixedStatus ?? filter;
  const dealers = useQuery({
    queryKey: ["admin", "dealers", status, limit],
    queryFn: () => api<Paginated<DealerRow>>(`/admin/dealers${qs({ status, pageSize: limit ?? 100 })}`),
    placeholderData: (prev) => prev,
  });
  const plans = useQuery({ queryKey: ["plans"], queryFn: () => api<Plan[]>("/plans"), staleTime: Infinity });
  const [planFor, setPlanFor] = useState<Record<string, string>>({});

  const approve = useAdminAction((id: string) => ({ path: `/admin/dealers/${id}/approve`, json: { planId: planFor[id] || undefined } }));
  const reject = useAdminAction(({ id, reason }: { id: string; reason: string }) => ({ path: `/admin/dealers/${id}/reject`, json: { reason } }));
  const suspend = useAdminAction((id: string) => ({ path: `/admin/dealers/${id}/suspend` }));
  const error = approve.error ?? reject.error ?? suspend.error;

  return (
    <Panel
      title={fixedStatus === "PENDING_KYC" ? "Dealers waiting for KYC review" : `Dealers${dealers.data ? ` (${dealers.data.total})` : ""}`}
      action={limit ? <PanelLink href="/dashboard/dealers">All dealers</PanelLink> : undefined}
    >
      {!fixedStatus && (
        <div className="border-b border-border px-4 py-3">
          <FilterTabs value={filter} onChange={setFilter} options={STATUSES.map((s) => ({ value: s, label: s ? pretty(s) : "All" }))} />
        </div>
      )}
      {error && <div className="p-3"><Alert>{error}</Alert></div>}
      {dealers.data?.items.length ? (
        <ul className="divide-y divide-border">
          {dealers.data.items.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-60">
                <p className="truncate font-medium">{r.businessName}</p>
                <p className="text-xs text-muted">
                  {[r.user.name, r.user.phone, r.city?.name, r.gstNumber ? `GST ${r.gstNumber}` : "No GST", `joined ${fmtDate(r.createdAt)}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Badge tone={statusTone(r.status)}>{pretty(r.status)}</Badge>
              {r.status === "PENDING_KYC" && (
                <>
                  <div className="w-40">
                    <Dropdown
                      label={`Plan for ${r.businessName}`}
                      size="sm"
                      variant="surface"
                      value={planFor[r.id] ?? ""}
                      onChange={(v) => setPlanFor((p) => ({ ...p, [r.id]: v }))}
                      options={[{ value: "", label: "Starter (default)" }, ...(plans.data?.map((p) => ({ value: p.id, label: `${p.name} (${p.listingLimit} cars)` })) ?? [])]}
                    />
                  </div>
                  <div className="flex gap-3">
                    <Button size="sm" onClick={() => approve.mutate(r.id)} loading={approve.isPending && approve.variables === r.id}><Check className="h-4 w-4" aria-hidden />Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => { const reason = askReason(`Why are you rejecting ${r.businessName}?`); if (reason) reject.mutate({ id: r.id, reason }); }}>
                      <X className="h-4 w-4" aria-hidden />Reject
                    </Button>
                  </div>
                </>
              )}
              {r.status === "ACTIVE" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.confirm(`Suspend ${r.businessName}? Their cars will be hidden from the site until you re-activate them.`) && suspend.mutate(r.id)}
                  loading={suspend.isPending && suspend.variables === r.id}
                >
                  <Ban className="h-4 w-4" aria-hidden />Suspend
                </Button>
              )}
              {r.status === "SUSPENDED" && (
                <Button size="sm" variant="outline" onClick={() => approve.mutate(r.id)} loading={approve.isPending && approve.variables === r.id}><RotateCcw className="h-4 w-4" aria-hidden />Re-activate</Button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{dealers.isLoading ? "Loading…" : status === "PENDING_KYC" ? "No dealers waiting for KYC review." : "No dealers match."}</Empty>
      )}
    </Panel>
  );
}
