"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api/api";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Button } from "../common/ui";
import { askReason, Empty, fmtDateTime, Kpis, Panel, PanelLink, pretty, statusTone } from "./common";

interface Dash { today: number; pending: number; completed: number; rework: number }
interface Job { id: string; code: string; type: string; status: string; scheduledAt: string | null; address: string | null; vehicle: { title: string } | null; dealer: { businessName: string } | null; city: { name: string } | null; lat: number | null; lng: number | null }

const useEngDash = () => useQuery({ queryKey: ["engineer", "dash"], queryFn: () => api<Dash>("/engineer/dashboard") });

export function EngineerOverview() {
  const dash = useEngDash();
  const d = dash.data;
  return (
    <div className="space-y-6">
      <Kpis
        loading={dash.isLoading}
        items={[
          { label: "Today", value: d?.today, href: "/dashboard/inspections" },
          { label: "Pending", value: d?.pending, href: "/dashboard/inspections" },
          { label: "Rework", value: d?.rework, tone: "warn" },
          { label: "Completed", value: d?.completed },
        ]}
      />
      <EngineerJobs limit={5} />
    </div>
  );
}

export function EngineerJobs({ limit }: { limit?: number }) {
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const jobs = useQuery({ queryKey: ["engineer", "jobs"], queryFn: () => api<Paginated<Job>>("/inspections?bucket=pending&pageSize=50") });
  const act = useMutation({
    mutationFn: ({ id, action, reason }: { id: string; action: "accept" | "decline"; reason?: string }) =>
      api(`/inspections/${id}/${action}`, { method: "POST", json: action === "decline" ? { reason } : undefined }),
    onSuccess: () => {
      setError(null);
      void qc.invalidateQueries({ queryKey: ["engineer"] });
    },
    onError: (e: Error) => setError(e.message),
  });
  function decline(id: string) {
    const reason = askReason("Reason for declining?");
    if (reason) act.mutate({ id, action: "decline", reason });
    else setError("A reason is required to decline a job");
  }
  const rows = jobs.data?.items.slice(0, limit) ?? [];

  return (
    <div className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <Panel title={limit ? "Upcoming jobs" : "My jobs"} action={limit ? <PanelLink href="/dashboard/inspections">All jobs</PanelLink> : undefined}>
        {rows.length ? (
          <ul className="divide-y divide-border">
            {rows.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-medium">{j.vehicle?.title ?? pretty(j.type)} <span className="font-mono text-xs text-muted">{j.code}</span></p>
                  <p className="text-xs text-muted">
                    {j.scheduledAt ? fmtDateTime(j.scheduledAt) : "Not scheduled"} · {j.dealer?.businessName ?? ""} {j.address ?? ""}
                  </p>
                </div>
                <Badge tone={statusTone(j.status)}>{pretty(j.status)}</Badge>
                {(j.lat != null || j.address) && (
                  <a className="inline-flex items-center gap-1 text-xs font-semibold text-accent-hover pointer-coarse:h-11 pointer-coarse:px-2 pointer-coarse:text-sm" target="_blank" rel="noopener" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(j.lat != null ? `${j.lat},${j.lng}` : j.address ?? "")}`}>
                    <MapPin className="h-3.5 w-3.5" aria-hidden />Navigate
                  </a>
                )}
                {j.status === "ASSIGNED" && (
                  <>
                    <Button size="sm" onClick={() => act.mutate({ id: j.id, action: "accept" })} loading={act.isPending && act.variables?.id === j.id && act.variables.action === "accept"}>Accept</Button>
                    <Button size="sm" variant="outline" onClick={() => decline(j.id)}>Decline</Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{jobs.isLoading ? "Loading…" : "No assigned jobs right now."}</Empty>
        )}
      </Panel>
      {!limit && <p className="text-xs text-muted">Next build step: the offline inspection checklist screen (IndexedDB + sync to POST /inspections/:id/sync).</p>}
    </div>
  );
}
