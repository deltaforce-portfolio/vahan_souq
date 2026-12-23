"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api/api";
import type { Paginated } from "@/lib/types";
import { carHref, formatPriceShort } from "@/lib/utils/format";
import { Plus } from "lucide-react";
import { Alert, Badge, Button, buttonClass } from "../../common/ui";
import { Empty, FilterTabs, Panel, PanelLink, pretty, statusTone } from "../common";
import { useDealerAction, useDealerMe } from "./shared";

interface Car { id: string; title: string; slug: string; status: string; expectedPrice: number | null; rejectionReason: string | null; city: { slug: string; name: string } | null; _count: { leads: number } }

/** Matches the API's EDITABLE list: sold cars can't be edited. */
const EDITABLE = ["PENDING_APPROVAL", "REJECTED", "LIVE", "BOOKED"];
const FILTERS = ["", "LIVE", "PENDING_APPROVAL", "BOOKED", "SOLD", "REJECTED"].map((s) => ({ value: s, label: s === "REJECTED" ? "Sent back" : s ? pretty(s) : "All" }));
/** The moves the API allows a dealer to make on a listing (see DEALER_CAR_MOVES in the mock API). */
const MOVES: Record<string, { to: string; label: string }[]> = {
  LIVE: [{ to: "BOOKED", label: "Mark booked" }, { to: "SOLD", label: "Mark sold" }],
  BOOKED: [{ to: "LIVE", label: "Back on sale" }, { to: "SOLD", label: "Mark sold" }],
};

export function DealerInventory({ limit }: { limit?: number }) {
  const [filter, setFilter] = useState("");
  const active = useDealerMe().data?.dealer?.status === "ACTIVE";
  const cars = useQuery({ queryKey: ["dealer", "cars"], queryFn: () => api<Paginated<Car>>("/vehicles?pageSize=100"), enabled: active });
  const move = useDealerAction(({ id, status }: { id: string; status: string }) => ({ path: `/vehicles/${id}/status`, json: { status } }));
  const rows = (cars.data?.items ?? []).filter((c) => !filter || c.status === filter).slice(0, limit);

  return (
    <Panel title={limit ? "My cars" : `My cars${cars.data ? ` (${cars.data.total})` : ""}`} action={limit ? <PanelLink href="/dashboard/listings">Manage cars</PanelLink> : undefined}>
      {!limit && active && (
        <div className="border-b border-border px-4 py-3">
          <FilterTabs value={filter} onChange={setFilter} options={FILTERS} />
        </div>
      )}
      {move.error && <div className="p-3"><Alert>{move.error}</Alert></div>}
      {!active ? (
        <Empty>Your cars appear here once your KYC is approved and your account is active.</Empty>
      ) : rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-60">
                {(c.status === "LIVE" || c.status === "BOOKED") && c.city ? (
                  <Link href={carHref({ slug: c.slug, city: c.city })} className="font-medium hover:underline">{c.title}</Link>
                ) : (
                  <p className="font-medium">{c.title}</p>
                )}
                <p className="text-xs text-muted">
                  {formatPriceShort(c.expectedPrice)} · {c._count.leads} lead{c._count.leads === 1 ? "" : "s"}
                  {c.status === "PENDING_APPROVAL" ? " · Our team is reviewing it" : ""}
                </p>
                {c.status === "REJECTED" && <p className="mt-0.5 text-xs text-danger">Sent back: {c.rejectionReason || "no reason given"}</p>}
              </div>
              <Badge tone={statusTone(c.status)}>{c.status === "REJECTED" ? "Sent back" : pretty(c.status)}</Badge>
              {/* a sent-back car is the one thing to act on, so its button shows on the overview too */}
              {c.status === "REJECTED" ? (
                <Link href={`/dashboard/listings/edit?id=${encodeURIComponent(c.id)}`} className={buttonClass("primary", "sm")}>Fix &amp; resubmit</Link>
              ) : (
                !limit && EDITABLE.includes(c.status) && <Link href={`/dashboard/listings/edit?id=${encodeURIComponent(c.id)}`} className={buttonClass("outline", "sm")}>Edit</Link>
              )}
              {!limit &&
                MOVES[c.status]?.map((m) => (
                  <Button
                    key={m.to}
                    size="sm"
                    variant="outline"
                    loading={move.isPending && move.variables?.id === c.id && move.variables.status === m.to}
                    onClick={() => (m.to !== "SOLD" || window.confirm(`Mark ${c.title} as sold? It leaves the site.`)) && move.mutate({ id: c.id, status: m.to })}
                  >
                    {m.label}
                  </Button>
                ))}
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{cars.isLoading ? "Loading…" : filter ? "No cars with this status." : "No cars yet. Use Add a car to list your first one."}</Empty>
      )}
      {!limit && active && <p className="border-t border-border px-4 py-2 text-xs text-muted">Bulk upload (many cars from a spreadsheet) is the next build step.</p>}
    </Panel>
  );
}

/** Opens the add-car wizard; only shown to an active dealer (the wizard explains why otherwise). */
export function AddCarButton() {
  const active = useDealerMe().data?.dealer?.status === "ACTIVE";
  if (!active) return null;
  return (
    <Link href="/dashboard/listings/new" className={buttonClass("primary")}>
      <Plus className="h-4 w-4" aria-hidden />Add a car
    </Link>
  );
}
