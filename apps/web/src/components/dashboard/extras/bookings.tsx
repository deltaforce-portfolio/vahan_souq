"use client";
/** PDI bookings: the customer's own (status line, pay, cancel) and the admin queue (move each one along). */
import Link from "next/link";
import { CalendarClock, MapPin } from "lucide-react";
import { BOOKING_STEPS, useAdminBookings, useCustomerAction, useMyBookings, type Booking } from "@/lib/api/extras";
import { formatRegistration } from "@/lib/schemas/service-request";
import { cn } from "@/lib/utils/format";
import { STEP_LABEL } from "../../booking/booking-flow";
import { Alert, Badge, buttonClass, Dropdown } from "../../common/ui";
import { useAdminAction } from "../admin/shared";
import { Empty, fmtDateTime, Panel, PanelLink } from "../common";
import { DashboardPage } from "../page-frame";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];
const slotLabel = (b: Booking) =>
  new Date(`${b.slotDate}T${b.slotTime}`).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const tone = (s: string) => (s === "RELEASED" ? "success" : s === "CANCELLED" ? "danger" : s === "BOOKED" ? "warning" : "accent");

export function BookingsSection() {
  return (
    <DashboardPage href="/dashboard/bookings" description="Pre-delivery inspections booked online, from slot to report.">
      {(role) => (ADMIN_ROLES.includes(role) ? <AdminBookings /> : <CustomerBookings />)}
    </DashboardPage>
  );
}

function StatusLine({ b }: { b: Booking }) {
  if (b.status === "CANCELLED") return <p className="text-xs text-danger">Cancelled</p>;
  const at = BOOKING_STEPS.indexOf(b.status);
  return (
    <ol className="grid grid-cols-6 gap-1" aria-label={`Status: ${STEP_LABEL[b.status]}`}>
      {BOOKING_STEPS.map((s, i) => (
        <li key={s} title={STEP_LABEL[s]}>
          <span className={cn("block h-1.5 rounded-full", i <= at ? (i === BOOKING_STEPS.length - 1 ? "bg-success" : "bg-foreground") : "bg-foreground/10")} />
          <span className={cn("mt-1 hidden truncate text-[11px] sm:block", i === at ? "font-semibold text-foreground" : "text-muted")}>{STEP_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}

/** The customer's bookings. `limit` gives the short overview version. */
export function CustomerBookings({ limit }: { limit?: number }) {
  const bookings = useMyBookings();
  const act = useCustomerAction(({ id, what }: { id: string; what: "pay" | "cancel" }) => ({ path: `/me/bookings/${id}/${what}` }));
  const all = bookings.data ?? [];
  const rows = limit ? all.filter((b) => b.status !== "CANCELLED" && b.status !== "RELEASED").slice(0, limit) : all;
  if (limit && !rows.length) return null;
  return (
    <Panel title={limit ? "Your inspections" : "PDI bookings"} action={limit ? <PanelLink href="/dashboard/bookings">All bookings</PanelLink> : <PanelLink href="/book">Book a PDI</PanelLink>}>
      {(bookings.error || act.error) && <div className="p-3"><Alert>{bookings.error?.message ?? act.error}</Alert></div>}
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((b) => (
            <li key={b.id} className="space-y-3 px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{b.car.year} {b.car.brand} {b.car.model} <span className="font-normal text-muted">· {b.service === "PDI_NEW" ? "New car PDI" : "Used car PDI"}</span></p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" aria-hidden />{slotLabel(b)}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{b.city} {b.pincode}</span>
                    {b.car.registration && <span className="font-mono">{formatRegistration(b.car.registration)}</span>}
                  </p>
                </div>
                <Badge tone={tone(b.status)}>{STEP_LABEL[b.status]}</Badge>
              </div>
              <StatusLine b={b} />
              <div className="flex flex-wrap items-center gap-2">
                {b.status === "BOOKED" && (
                  <button className={buttonClass("primary", "sm")} disabled={act.isPending} onClick={() => act.mutate({ id: b.id, what: "pay" })}>Pay now (demo)</button>
                )}
                {(b.status === "BOOKED" || b.status === "PAID") && (
                  <button
                    className={buttonClass("outline", "sm")}
                    disabled={act.isPending}
                    onClick={() => window.confirm("Cancel this inspection booking?") && act.mutate({ id: b.id, what: "cancel" })}
                  >
                    Cancel
                  </button>
                )}
                {b.status === "RELEASED" && <Link href="/sample-report" className={buttonClass("secondary", "sm")}>Open report</Link>}
                {b.status === "BOOKED" && <span className="text-xs text-muted">Demo payment: nothing is charged.</span>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{bookings.isLoading ? "Loading…" : <>No inspections booked yet. <Link href="/book" className="font-semibold text-accent-hover hover:underline">Book a PDI</Link></>}</Empty>
      )}
    </Panel>
  );
}

/** Every booking, newest first, with a status control. `limit` shows only those waiting on the team. */
export function AdminBookings({ limit }: { limit?: number }) {
  const bookings = useAdminBookings();
  const move = useAdminAction(({ id, status }: { id: string; status: string }) => ({ path: `/admin/bookings/${id}/status`, json: { status } }));
  const all = bookings.data ?? [];
  const rows = limit ? all.filter((b) => b.status !== "RELEASED" && b.status !== "CANCELLED").slice(0, limit) : all;
  return (
    <Panel title={limit ? "PDI bookings to handle" : "PDI bookings"} action={limit ? <PanelLink href="/dashboard/bookings">All bookings</PanelLink> : undefined}>
      {(bookings.error || move.error) && <div className="p-3"><Alert>{bookings.error?.message ?? move.error}</Alert></div>}
      {rows.length ? (
        <ul className="divide-y divide-border">
          {rows.map((b) => {
            const at = BOOKING_STEPS.indexOf(b.status as (typeof BOOKING_STEPS)[number]);
            const next = b.status === "CANCELLED" ? [] : [...BOOKING_STEPS.slice(at + 1), ...(b.status === "RELEASED" ? [] : ["CANCELLED" as const])];
            return (
              <li key={b.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="truncate font-medium">{b.name} <span className="font-normal text-muted">· {b.car.year} {b.car.brand} {b.car.model}</span></p>
                  <p className="text-xs text-muted">
                    {b.service === "PDI_NEW" ? "New" : "Used"} · {slotLabel(b)} · {b.city} {b.pincode} · {b.address} · <span className="font-mono">{b.phone}</span> · booked {fmtDateTime(b.createdAt)}
                  </p>
                </div>
                <Badge tone={tone(b.status)}>{STEP_LABEL[b.status]}</Badge>
                {next.length > 0 && (
                  <div className="w-44">
                    <Dropdown label={`Move booking for ${b.name}`} size="sm" variant="surface" placeholder="Move to…" value="" onChange={(status) => move.mutate({ id: b.id, status })} options={next.map((s) => ({ value: s, label: STEP_LABEL[s] }))} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>{bookings.isLoading ? "Loading…" : limit ? "Nothing waiting. New online bookings show up here." : "No online bookings yet."}</Empty>
      )}
    </Panel>
  );
}
