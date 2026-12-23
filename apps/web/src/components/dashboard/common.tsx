"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/format";
import { Card, Skeleton } from "../common/ui";

type Kpi = { label: string; value: number | string | undefined; tone?: "warn"; /** Makes the tile a link to the section that deals with it. */ href?: string };

export function Kpis({ items, loading }: { items: Kpi[]; loading?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {items.map((k) => {
        const body = (
          <>
            <p className="text-xs font-medium text-muted">{k.label}</p>
            {loading ? <Skeleton className="mt-2 h-7 w-12" /> : <p className={`mt-1 text-2xl font-bold ${k.tone === "warn" && Number(k.value) > 0 ? "text-danger" : "text-foreground"}`}>{k.value ?? "—"}</p>}
          </>
        );
        return k.href ? (
          <Link key={k.label} href={k.href} className="rounded-xl border border-border bg-surface p-4 transition-shadow hover:shadow-md">{body}</Link>
        ) : (
          <Card key={k.label} className="p-4">{body}</Card>
        );
      })}
    </div>
  );
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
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

/** Status filter above a list. `value` "" means all. */
export function FilterTabs({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div role="tablist" aria-label="Filter" className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-semibold transition-colors pointer-coarse:min-h-11 pointer-coarse:px-4",
            value === o.value ? "border-foreground bg-foreground text-background" : "border-border bg-surface text-foreground/75 hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="shrink-0 text-sm font-semibold text-accent-hover hover:underline pointer-coarse:-my-2 pointer-coarse:py-3">{children}</Link>;
}

/** Asks for a reason (min 3 characters) before a rejection or similar; null if cancelled. */
export function askReason(question: string): string | null {
  const r = window.prompt(question)?.trim();
  return r && r.length >= 3 ? r : null;
}

export const fmtDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—");
export const fmtDateTime = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");

export const statusTone = (s: string): "success" | "warning" | "danger" | "neutral" | "accent" =>
  ["LIVE", "ACTIVE", "APPROVED", "WON", "SOLD"].includes(s) ? "success"
  : ["PENDING_APPROVAL", "PENDING_KYC", "INSPECTION", "SUBMITTED", "ASSIGNED", "NEW"].includes(s) ? "warning"
  : ["REJECTED", "SUSPENDED", "LOST", "DECLINED"].includes(s) ? "danger"
  : ["IN_PROGRESS", "ACCEPTED", "NEGOTIATION", "TEST_DRIVE_SCHEDULED", "BOOKED", "CONTACTED"].includes(s) ? "accent"
  : "neutral";

export const pretty = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
