"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Button } from "../ui";
import { Empty, Kpis, Panel, pretty, statusTone } from "./common";

interface Dash { today: number; pending: number; completed: number; rework: number }
interface Job { id: string; code: string; type: string; status: string; scheduledAt: string | null; address: string | null; vehicle: { title: string } | null; dealer: { businessName: string } | null; city: { name: string } | null; lat: number | null; lng: number | null }

export function EngineerDashboard() {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const dash = useQuery({ queryKey: ["eng-dash"], queryFn: () => api<Dash>("/engineer/dashboard") });
  const jobs = useQuery({ queryKey: ["eng-jobs"], queryFn: () => api<Paginated<Job>>("/inspections?bucket=pending&pageSize=20") });
  const act = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "decline" }) => {
      if (action === "decline") {
        const reason = window.prompt("Reason for declining?")?.trim();
        if (!reason || reason.length < 3) throw new Error("A reason is required");
        return api(`/inspections/${id}/decline`, { method: "POST", json: { reason } });
      }
      return api(`/inspections/${id}/accept`, { method: "POST" });
    },
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["eng-jobs"] });
      void qc.invalidateQueries({ queryKey: ["eng-dash"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  const d = dash.data;
  return (
    <div className="space-y-6">
      <Kpis loading={dash.isLoading} items={[{ label: "Today", value: d?.today }, { label: "Pending", value: d?.pending }, { label: "Rework", value: d?.rework, tone: "warn" }, { label: "Completed", value: d?.completed }]} />
      {error && <Alert>{error}</Alert>}
      <Panel title="My jobs">
        {jobs.data?.items.length ? (
          <ul className="divide-y divide-border">
            {jobs.data.items.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{j.vehicle?.title ?? pretty(j.type)} <span className="font-mono text-xs text-muted">{j.code}</span></p>
                  <p className="text-xs text-muted">
                    {j.scheduledAt ? new Date(j.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Not scheduled"} · {j.dealer?.businessName ?? ""} {j.address ?? ""}
                  </p>
                </div>
                <Badge tone={statusTone(j.status)}>{pretty(j.status)}</Badge>
                {(j.lat != null || j.address) && (
                  <a className="inline-flex items-center gap-1 text-xs font-semibold text-accent-hover" target="_blank" rel="noopener" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(j.lat != null ? `${j.lat},${j.lng}` : j.address ?? "")}`}>
                    <MapPin className="h-3.5 w-3.5" aria-hidden />Navigate
                  </a>
                )}
                {j.status === "ASSIGNED" && (
                  <>
                    <Button size="sm" onClick={() => act.mutate({ id: j.id, action: "accept" })}>Accept</Button>
                    <Button size="sm" variant="outline" onClick={() => act.mutate({ id: j.id, action: "decline" })}>Decline</Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{jobs.isLoading ? "Loading…" : "No assigned jobs right now."}</Empty>
        )}
      </Panel>
      <p className="text-xs text-muted">Next build step: the offline inspection checklist screen (IndexedDB + sync to POST /inspections/:id/sync).</p>
    </div>
  );
}
