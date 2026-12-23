"use client";
import { useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api/api";
import type { Paginated } from "@/lib/types";
import { Alert, Badge, Dropdown } from "../../common/ui";
import { askReason, Empty, FilterTabs, fmtDateTime, Panel, PanelLink, pretty, statusTone } from "../common";
import { useDealerAction } from "./shared";

interface Lead { id: string; name: string; phone: string; phoneMasked: boolean; status: string; source: string; createdAt: string; slaBreachedAt: string | null; vehicle: { title: string } | null }

/** Where a lead may move next; WON is final. */
const NEXT_STATUS: Record<string, string[]> = {
  NEW: ["CONTACTED", "INTERESTED", "TEST_DRIVE_SCHEDULED", "LOST"],
  CONTACTED: ["INTERESTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION", "LOST"],
  INTERESTED: ["CONTACTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION", "WON", "LOST"],
  TEST_DRIVE_SCHEDULED: ["INTERESTED", "NEGOTIATION", "WON", "LOST"],
  NEGOTIATION: ["WON", "LOST"],
  LOST: ["CONTACTED"],
  WON: [],
};
const OPEN = ["NEW", "CONTACTED", "INTERESTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION"];
/** How long a NEW lead has waited for a first reply, once it's past an hour ("3h", "2d"). */
function waited(createdAt: string, now: number): string | null {
  const mins = (now - new Date(createdAt).getTime()) / 60_000;
  if (mins < 60) return null;
  return mins < 24 * 60 ? `${Math.floor(mins / 60)}h` : `${Math.floor(mins / (24 * 60))}d`;
}

const FILTERS = [
  { value: "open", label: "Open" },
  { value: "NEW", label: "New" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
  { value: "", label: "All" },
];

/** The dealer's lead inbox: reveal the buyer's number, move the lead along. `limit` gives the short overview version. */
export function DealerLeads({ limit }: { limit?: number }) {
  const [filter, setFilter] = useState("open");
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [now] = useState(() => Date.now());
  const leads = useQuery({ queryKey: ["dealer", "leads"], queryFn: () => api<Paginated<Lead>>("/leads?pageSize=100") });
  const setStatus = useDealerAction(({ id, status, lostReason }: { id: string; status: string; lostReason?: string }) => ({ path: `/leads/${id}/status`, json: { status, lostReason } }));

  async function reveal(id: string) {
    try {
      const r = await api<{ phone: string }>(`/leads/${id}/reveal-phone`, { method: "POST" });
      setRevealed((x) => ({ ...x, [id]: r.phone }));
    } catch (e) {
      setStatus.setError((e as Error).message);
    }
  }
  function move(id: string, status: string) {
    if (status !== "LOST") return setStatus.mutate({ id, status });
    const lostReason = askReason("Why was this lead lost?");
    if (lostReason) setStatus.mutate({ id, status, lostReason });
    else setStatus.setError("A reason is required to close a lead as lost");
  }

  const all = leads.data?.items ?? [];
  const rows = (limit ? all.filter((l) => l.status === "NEW") : all.filter((l) => (filter === "open" ? OPEN.includes(l.status) : !filter || l.status === filter))).slice(0, limit);

  return (
    <Panel title={limit ? "New leads" : "Lead inbox"} action={limit ? <PanelLink href="/dashboard/leads">Open inbox</PanelLink> : undefined}>
      {!limit && (
        <div className="border-b border-border px-4 py-3">
          <FilterTabs value={filter} onChange={setFilter} options={FILTERS} />
        </div>
      )}
      {setStatus.error && <div className="p-3"><Alert>{setStatus.error}</Alert></div>}
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((l) => (
            <li key={l.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${l.slaBreachedAt && l.status === "NEW" ? "bg-red-50" : ""}`}>
              <div className="min-w-0 flex-1 basis-60">
                <p className="truncate font-medium">{l.name} <span className="font-normal text-muted">· {l.vehicle?.title || "General enquiry"}</span></p>
                <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                  {revealed[l.id] ? (
                    <a href={`tel:${revealed[l.id]}`} className="font-mono text-foreground hover:underline">{revealed[l.id]}</a>
                  ) : (
                    <span className="font-mono">{l.phone}</span>
                  )}
                  {l.phoneMasked && !revealed[l.id] && (
                    <button onClick={() => reveal(l.id)} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-accent-hover pointer-coarse:min-h-11 pointer-coarse:px-1"><Eye className="h-3 w-3" aria-hidden />View number</button>
                  )}
                  <span>{pretty(l.source)} · {fmtDateTime(l.createdAt)}</span>
                </p>
                {l.status === "NEW" && waited(l.createdAt, now) && (
                  <p className="mt-1 text-xs font-semibold text-danger">Waiting {waited(l.createdAt, now)} for a reply. Reply soon so the buyer doesn&apos;t move on.</p>
                )}
              </div>
              <Badge tone={statusTone(l.status)}>{pretty(l.status)}</Badge>
              {NEXT_STATUS[l.status]?.length ? (
                <div className="w-44">
                  <Dropdown
                    label={`Update status for ${l.name}`}
                    size="sm"
                    variant="surface"
                    placeholder="Move to…"
                    value=""
                    onChange={(v) => move(l.id, v)}
                    options={NEXT_STATUS[l.status].map((s) => ({ value: s, label: pretty(s) }))}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{leads.isLoading ? "Loading…" : limit ? "No new leads. You're all caught up." : all.length ? "No leads match this filter." : "No leads yet. They appear here when buyers enquire on your cars."}</Empty>
      )}
    </Panel>
  );
}
