"use client";
import type { ReactNode } from "react";
import { Card, Skeleton } from "../ui";

export function Kpis({ items, loading }: { items: { label: string; value: number | string | undefined; tone?: "warn" }[]; loading?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((k) => (
        <Card key={k.label} className="p-4">
          <p className="text-xs font-medium text-muted">{k.label}</p>
          {loading ? <Skeleton className="mt-2 h-7 w-12" /> : <p className={`mt-1 text-2xl font-bold ${k.tone === "warn" && Number(k.value) > 0 ? "text-danger" : "text-foreground"}`}>{k.value ?? "—"}</p>}
        </Card>
      ))}
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      <div>{children}</div>
    </Card>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-8 text-center text-sm text-muted">{children}</p>;
}

export const statusTone = (s: string): "success" | "warning" | "danger" | "neutral" | "accent" =>
  ["LIVE", "ACTIVE", "APPROVED", "WON", "SOLD"].includes(s) ? "success"
  : ["PENDING_APPROVAL", "PENDING_KYC", "INSPECTION", "SUBMITTED", "ASSIGNED", "NEW"].includes(s) ? "warning"
  : ["REJECTED", "SUSPENDED", "LOST"].includes(s) ? "danger"
  : ["IN_PROGRESS", "ACCEPTED", "NEGOTIATION", "TEST_DRIVE_SCHEDULED"].includes(s) ? "accent"
  : "neutral";

export const pretty = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
