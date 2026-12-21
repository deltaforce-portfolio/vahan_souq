"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { formatPriceShort } from "@/lib/format";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Button, Select } from "../ui";
import { Empty, Kpis, Panel, pretty, statusTone } from "./common";

interface Dash { totalCars: number; live: number; pending: number; inspection: number; sold: number; leadsToday: number; slaBreached: number; activeDealers: number; pendingDealers: number; openInspections: number }
interface DealerRow { id: string; businessName: string; status: string; gstNumber: string | null; createdAt: string; user: { name: string; phone: string }; city: { name: string } | null }
interface QueueRow { id: string; title: string; slug: string; expectedPrice: number | null; submittedAt: string | null; status: string; dealer: { businessName: string }; city: { name: string; slug: string } | null }
interface Plan { id: string; name: string; listingLimit: number }

export function AdminDashboard() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const dash = useQuery({ queryKey: ["dash"], queryFn: () => api<Dash>("/reports/dashboard") });
  const dealers = useQuery({ queryKey: ["admin-dealers", "PENDING_KYC"], queryFn: () => api<Paginated<DealerRow>>("/admin/dealers?status=PENDING_KYC&pageSize=10") });
  const queue = useQuery({ queryKey: ["approval-queue"], queryFn: () => api<Paginated<QueueRow>>("/admin/vehicles/approval-queue?pageSize=10") });
  const plans = useQuery({ queryKey: ["admin-plans"], queryFn: () => api<Plan[]>("/plans") });
  const [planFor, setPlanFor] = useState<Record<string, string>>({});

  const onError = (e: Error) => setError(e.message);
  const refresh = () => {
    setError(null);
    void qc.invalidateQueries({ queryKey: ["dash"] });
    void qc.invalidateQueries({ queryKey: ["admin-dealers"] });
    void qc.invalidateQueries({ queryKey: ["approval-queue"] });
  };
  const approveDealer = useMutation({ mutationFn: (id: string) => api(`/admin/dealers/${id}/approve`, { method: "POST", json: { planId: planFor[id] || undefined } }), onSuccess: refresh, onError });
  const rejectDealer = useMutation({ mutationFn: ({ id, reason }: { id: string; reason: string }) => api(`/admin/dealers/${id}/reject`, { method: "POST", json: { reason } }), onSuccess: refresh, onError });
  const approveCar = useMutation({ mutationFn: (id: string) => api(`/admin/vehicles/${id}/approve`, { method: "POST" }), onSuccess: refresh, onError });
  const rejectCar = useMutation({ mutationFn: ({ id, reason }: { id: string; reason: string }) => api(`/admin/vehicles/${id}/reject`, { method: "POST", json: { reason } }), onSuccess: refresh, onError });

  const askReason = (label: string) => {
    const r = window.prompt(`Reason for rejecting ${label}?`);
    return r && r.trim().length >= 3 ? r.trim() : null;
  };
  const d = dash.data;

  return (
    <div className="space-y-6">
      <Kpis
        loading={dash.isLoading}
        items={[
          { label: "Live cars", value: d?.live },
          { label: "Pending approval", value: d?.pending, tone: "warn" },
          { label: "Leads today", value: d?.leadsToday },
          { label: "Leads not attended", value: d?.slaBreached, tone: "warn" },
          { label: "Active dealers", value: d?.activeDealers },
          { label: "Dealers awaiting KYC", value: d?.pendingDealers, tone: "warn" },
          { label: "Open inspections", value: d?.openInspections },
          { label: "In inspection", value: d?.inspection },
          { label: "Sold", value: d?.sold },
          { label: "Total cars", value: d?.totalCars },
        ]}
      />
      {error && <Alert>{error}</Alert>}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Dealer KYC approvals">
          {dealers.data?.items.length ? (
            <ul className="divide-y divide-border">
              {dealers.data.items.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{r.businessName}</p>
                    <p className="text-xs text-muted">{r.user.name} · {r.user.phone}{r.city ? ` · ${r.city.name}` : ""}{r.gstNumber ? ` · GST ${r.gstNumber}` : ""}</p>
                  </div>
                  <Select aria-label="Plan" className="h-8 w-32 text-xs" value={planFor[r.id] ?? ""} onChange={(e) => setPlanFor((p) => ({ ...p, [r.id]: e.target.value }))}>
                    <option value="">No plan</option>
                    {plans.data?.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.listingLimit})</option>)}
                  </Select>
                  <Button size="sm" onClick={() => approveDealer.mutate(r.id)} loading={approveDealer.isPending && approveDealer.variables === r.id}><Check className="h-4 w-4" aria-hidden />Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => { const reason = askReason(r.businessName); if (reason) rejectDealer.mutate({ id: r.id, reason }); }}><X className="h-4 w-4" aria-hidden />Reject</Button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dealers.isLoading ? "Loading…" : "No dealers waiting for KYC review."}</Empty>
          )}
        </Panel>

        <Panel title="Car approval queue">
          {queue.data?.items.length ? (
            <ul className="divide-y divide-border">
              {queue.data.items.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{v.title}</p>
                    <p className="text-xs text-muted">{v.dealer.businessName} · {formatPriceShort(v.expectedPrice)}{v.submittedAt ? ` · submitted ${new Date(v.submittedAt).toLocaleDateString("en-IN")}` : ""}</p>
                  </div>
                  <Badge tone={statusTone(v.status)}>{pretty(v.status)}</Badge>
                  <Button size="sm" onClick={() => approveCar.mutate(v.id)} loading={approveCar.isPending && approveCar.variables === v.id}><Check className="h-4 w-4" aria-hidden />Publish</Button>
                  <Button size="sm" variant="outline" onClick={() => { const reason = askReason(v.title); if (reason) rejectCar.mutate({ id: v.id, reason }); }}><X className="h-4 w-4" aria-hidden />Return</Button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{queue.isLoading ? "Loading…" : "No cars waiting for approval."}</Empty>
          )}
        </Panel>
      </div>
      <p className="text-xs text-muted">Engineer dispatch, leads, masters, CMS and reports already exist in the API (see the backend&apos;s Swagger docs at /docs); their admin screens are the next build step.</p>
    </div>
  );
}
