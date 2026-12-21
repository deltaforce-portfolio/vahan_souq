"use client";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { carHref, formatPriceShort } from "@/lib/format";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Select } from "../ui";
import { Empty, Kpis, Panel, pretty, statusTone } from "./common";

interface Me { dealer: { id: string; businessName: string; status: string } | null }
interface Dash { myCars: number; live: number; pending: number; sold: number; leads: number; newLeads: number; leadsToday: number }
interface Car { id: string; title: string; slug: string; status: string; expectedPrice: number | null; rejectionReason: string | null; city: { slug: string; name: string } | null; _count: { leads: number } }
interface Lead { id: string; name: string; phone: string; phoneMasked: boolean; status: string; source: string; createdAt: string; slaBreachedAt: string | null; vehicle: { title: string } | null }
interface Sub { listingsUsed: number; listingLimit: number; subscription: { endsAt: string; plan: { name: string } } | null }

const NEXT_STATUS: Record<string, string[]> = {
  NEW: ["CONTACTED", "INTERESTED", "TEST_DRIVE_SCHEDULED", "LOST"],
  CONTACTED: ["INTERESTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION", "LOST"],
  INTERESTED: ["CONTACTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION", "WON", "LOST"],
  TEST_DRIVE_SCHEDULED: ["INTERESTED", "NEGOTIATION", "WON", "LOST"],
  NEGOTIATION: ["WON", "LOST"],
  LOST: ["CONTACTED"],
  WON: [],
};

export function DealerDashboard() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const me = useQuery({ queryKey: ["me"], queryFn: () => api<Me>("/auth/me") });
  const active = me.data?.dealer?.status === "ACTIVE";
  const dash = useQuery({ queryKey: ["dash"], queryFn: () => api<Dash>("/reports/dashboard") });
  const sub = useQuery({ queryKey: ["my-sub"], queryFn: () => api<Sub>("/dealers/me/subscription") });
  const cars = useQuery({ queryKey: ["my-cars"], queryFn: () => api<Paginated<Car>>("/vehicles?pageSize=20"), enabled: active });
  const leads = useQuery({ queryKey: ["my-leads"], queryFn: () => api<Paginated<Lead>>("/leads?pageSize=20") });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => {
      const lostReason = status === "LOST" ? window.prompt("Why was this lead lost?")?.trim() : undefined;
      if (status === "LOST" && (!lostReason || lostReason.length < 3)) throw new Error("A reason is required to close a lead as lost");
      return api(`/leads/${id}/status`, { method: "POST", json: { status, lostReason } });
    },
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["my-leads"] });
      void qc.invalidateQueries({ queryKey: ["my-cars"] });
      void qc.invalidateQueries({ queryKey: ["dash"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  async function reveal(id: string) {
    try {
      const r = await api<{ phone: string }>(`/leads/${id}/reveal-phone`, { method: "POST" });
      setRevealed((x) => ({ ...x, [id]: r.phone }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const d = dash.data;
  const status = me.data?.dealer?.status;
  return (
    <div className="space-y-6">
      {status && status !== "ACTIVE" && (
        <Alert tone="info">
          Your dealer account is <strong>{pretty(status)}</strong>.{" "}
          {status === "REGISTERED" || status === "REJECTED"
            ? "Upload your GST certificate, trade licence and ID proof to submit KYC (POST /dealers/me/kyc). The KYC upload screen is the next build step."
            : status === "PENDING_KYC"
              ? "Our team is reviewing your documents. You can list cars once approved."
              : "Contact support for help."}
        </Alert>
      )}
      <Kpis
        loading={dash.isLoading}
        items={[
          { label: "My cars", value: d?.myCars },
          { label: "Live", value: d?.live },
          { label: "Pending", value: d?.pending },
          { label: "New leads", value: d?.newLeads, tone: "warn" },
          { label: "Sold", value: d?.sold },
        ]}
      />
      {sub.data && (
        <p className="text-sm text-muted">
          {sub.data.subscription ? `${sub.data.subscription.plan.name} plan · ${sub.data.listingsUsed}/${sub.data.listingLimit} listings used · renews ${new Date(sub.data.subscription.endsAt).toLocaleDateString("en-IN")}` : "No active plan."}
        </p>
      )}
      {error && <Alert>{error}</Alert>}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Lead inbox">
          {leads.data?.items.length ? (
            <ul className="divide-y divide-border">
              {leads.data.items.map((l) => (
                <li key={l.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${l.slaBreachedAt && l.status === "NEW" ? "bg-red-50" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{l.name} <span className="font-normal text-muted">· {l.vehicle?.title ?? "General enquiry"}</span></p>
                    <p className="flex items-center gap-2 text-xs text-muted">
                      <span className="font-mono">{revealed[l.id] ?? l.phone}</span>
                      {l.phoneMasked && !revealed[l.id] && (
                        <button onClick={() => reveal(l.id)} className="inline-flex items-center gap-0.5 font-semibold text-accent-hover"><Eye className="h-3 w-3" aria-hidden />View</button>
                      )}
                      · {pretty(l.source)} · {new Date(l.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <Badge tone={statusTone(l.status)}>{pretty(l.status)}</Badge>
                  {NEXT_STATUS[l.status]?.length ? (
                    <Select aria-label={`Update status for ${l.name}`} className="h-8 w-40 text-xs" value="" onChange={(e) => e.target.value && setStatus.mutate({ id: l.id, status: e.target.value })}>
                      <option value="">Move to…</option>
                      {NEXT_STATUS[l.status].map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
                    </Select>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{leads.isLoading ? "Loading…" : "No leads yet. They appear here when customers enquire on your cars."}</Empty>
          )}
        </Panel>

        <Panel title="My inventory">
          {!active ? (
            <Empty>Inventory unlocks after your KYC is approved.</Empty>
          ) : cars.data?.items.length ? (
            <ul className="divide-y divide-border">
              {cars.data.items.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    {c.status === "LIVE" || c.status === "BOOKED" ? (
                      <Link href={carHref(c)} className="truncate font-medium hover:underline">{c.title}</Link>
                    ) : (
                      <p className="truncate font-medium">{c.title}</p>
                    )}
                    <p className="text-xs text-muted">{formatPriceShort(c.expectedPrice)} · {c._count.leads} lead{c._count.leads === 1 ? "" : "s"}{c.rejectionReason && c.status === "REJECTED" ? ` · ${c.rejectionReason}` : ""}</p>
                  </div>
                  <Badge tone={statusTone(c.status)}>{pretty(c.status)}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{cars.isLoading ? "Loading…" : "No cars yet."}</Empty>
          )}
        </Panel>
      </div>
      <p className="text-xs text-muted">Next build step: the 5-step add-car wizard with photo upload, the bulk upload screen and the KYC upload screen (the API endpoints already exist).</p>
    </div>
  );
}
