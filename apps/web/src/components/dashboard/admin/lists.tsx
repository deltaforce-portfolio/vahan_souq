"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, qs } from "@/lib/api/api";
import { formatRegistration, SERVICES } from "@/lib/schemas/service-request";
import type { Paginated, Role } from "@/lib/types";
import { Alert, Badge, Dropdown } from "../../common/ui";
import { roleLabel } from "../nav";
import { Empty, FilterTabs, fmtDate, fmtDateTime, Panel, PanelLink, pretty, statusTone } from "../common";
import { useAdminAction } from "./shared";
import { InviteStaff, StaffAccess, StatusBadge, type AccountStatus } from "./staff";

const tabs = (values: string[]) => values.map((s) => ({ value: s, label: s ? pretty(s) : "All" }));
const th = "px-4 py-2 font-medium";
const td = "px-4 py-3";

function Table({ head, children, minWidth = 640 }: { head: string[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth }}>
        <thead className="bg-background/60 text-left text-xs text-muted">
          <tr>{head.map((h, i) => <th key={i} className={th}>{h || <span className="sr-only">Actions</span>}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

// ── Leads: every dealer's leads, read-only; dealers work them from their own inbox ──
interface LeadRow { id: string; name: string; phone: string; status: string; source: string; createdAt: string; vehicle: { title: string }; dealer: { businessName: string } }

export function AdminLeads() {
  const [status, setStatus] = useState("");
  const leads = useQuery({ queryKey: ["admin", "leads", status], queryFn: () => api<Paginated<LeadRow>>(`/admin/leads${qs({ status, pageSize: 100 })}`), placeholderData: (p) => p });
  return (
    <Panel title={`All leads${leads.data ? ` (${leads.data.total})` : ""}`}>
      <div className="border-b border-border px-4 py-3">
        <FilterTabs value={status} onChange={setStatus} options={tabs(["", "NEW", "CONTACTED", "TEST_DRIVE_SCHEDULED", "NEGOTIATION", "WON", "LOST"])} />
      </div>
      {leads.data?.items.length ? (
        <Table head={["Buyer", "Car", "Dealer", "Source", "Received", "Status"]} minWidth={820}>
          {leads.data.items.map((l) => (
            <tr key={l.id}>
              <td className={td}><p className="font-medium">{l.name}</p><p className="font-mono text-xs text-muted">{l.phone}</p></td>
              <td className={td}>{l.vehicle.title || "General enquiry"}</td>
              <td className={`${td} text-muted`}>{l.dealer.businessName}</td>
              <td className={`${td} text-muted`}>{pretty(l.source)}</td>
              <td className={`${td} text-muted`}>{fmtDateTime(l.createdAt)}</td>
              <td className={td}><Badge tone={statusTone(l.status)}>{pretty(l.status)}</Badge></td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty>{leads.isLoading ? "Loading…" : "No leads match."}</Empty>
      )}
      <p className="border-t border-border px-4 py-2 text-xs text-muted">Buyer numbers stay masked here; the dealer who owns the lead reveals and works it from their inbox.</p>
    </Panel>
  );
}

// ── Inspections: all engineer jobs ──
interface JobRow { id: string; code: string; type: string; status: string; scheduledAt: string | null; address: string; vehicle: { title: string }; dealer: { businessName: string }; city: { name: string } | null }

export function AdminInspections() {
  const [status, setStatus] = useState("");
  const jobs = useQuery({ queryKey: ["admin", "inspections"], queryFn: () => api<Paginated<JobRow>>("/admin/inspections?pageSize=100") });
  const rows = jobs.data?.items.filter((j) => !status || j.status === status) ?? [];
  return (
    <Panel title={`Inspection jobs${jobs.data ? ` (${jobs.data.total})` : ""}`}>
      <div className="border-b border-border px-4 py-3">
        <FilterTabs value={status} onChange={setStatus} options={tabs(["", "ASSIGNED", "ACCEPTED", "DECLINED", "COMPLETED"])} />
      </div>
      {rows.length ? (
        <Table head={["Job", "Car", "Dealer", "Where", "Scheduled", "Status"]} minWidth={820}>
          {rows.map((j) => (
            <tr key={j.id}>
              <td className={td}><p className="font-mono text-xs">{j.code}</p><p className="text-xs text-muted">{pretty(j.type)}</p></td>
              <td className={td}>{j.vehicle.title}</td>
              <td className={`${td} text-muted`}>{j.dealer.businessName}</td>
              <td className={`${td} text-muted`}>{[j.address, j.city?.name].filter(Boolean).join(", ")}</td>
              <td className={`${td} text-muted`}>{fmtDateTime(j.scheduledAt)}</td>
              <td className={td}><Badge tone={statusTone(j.status)}>{pretty(j.status)}</Badge></td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty>{jobs.isLoading ? "Loading…" : "No inspection jobs match."}</Empty>
      )}
    </Panel>
  );
}

// ── Call-back requests from the landing pages: the ops team calls these people back ──
interface RequestRow { id: string; service: string; name: string; phone: string; pincode: string; registration: string; status: string; createdAt: string }
const REQUEST_STATUSES = ["NEW", "CONTACTED", "CLOSED"];

export function AdminRequests({ limit }: { limit?: number }) {
  const [status, setStatus] = useState(limit ? "NEW" : "");
  const reqs = useQuery({ queryKey: ["admin", "service-requests", status, limit], queryFn: () => api<Paginated<RequestRow>>(`/admin/service-requests${qs({ status, pageSize: limit ?? 100 })}`), placeholderData: (p) => p });
  const update = useAdminAction(({ id, status }: { id: string; status: string }) => ({ path: `/admin/service-requests/${id}/status`, json: { status } }));
  return (
    <Panel title={limit ? "New call-back requests" : `Call-back requests${reqs.data ? ` (${reqs.data.total})` : ""}`} action={limit ? <PanelLink href="/dashboard/requests">All requests</PanelLink> : undefined}>
      {!limit && (
        <div className="border-b border-border px-4 py-3">
          <FilterTabs value={status} onChange={setStatus} options={tabs(["", ...REQUEST_STATUSES])} />
        </div>
      )}
      {update.error && <div className="p-3"><Alert>{update.error}</Alert></div>}
      {reqs.data?.items.length ? (
        <ul className="divide-y divide-border">
          {reqs.data.items.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{SERVICES.find((s) => s.id === r.service)?.label ?? pretty(r.service)}</p>
                <p className="text-xs text-muted">
                  {[r.name, <a key="tel" href={`tel:${r.phone}`} className="font-mono hover:underline">{r.phone}</a>, `PIN ${r.pincode}`, r.registration ? formatRegistration(r.registration) : null, fmtDate(r.createdAt)]
                    .filter(Boolean)
                    .map((part, i) => <span key={i}>{i > 0 && " · "}{part}</span>)}
                </p>
              </div>
              <div className="w-36">
                <Dropdown
                  label={`Status of ${r.name}'s request`}
                  size="sm"
                  variant="surface"
                  value={r.status}
                  onChange={(v) => v !== r.status && update.mutate({ id: r.id, status: v })}
                  options={REQUEST_STATUSES.map((s) => ({ value: s, label: pretty(s) }))}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{reqs.isLoading ? "Loading…" : status === "NEW" ? "No new call-back requests." : "No call-back requests match."}</Empty>
      )}
    </Panel>
  );
}

// ── Users ──
interface UserRow { id: string; name: string; phone: string; email: string | null; role: Role; status: AccountStatus; self: boolean; activationLink: string | null; dealer: { businessName: string } | null }

export function AdminUsers() {
  const [role, setRole] = useState("");
  const users = useQuery({ queryKey: ["admin", "users", role], queryFn: () => api<Paginated<UserRow>>(`/admin/users${qs({ role, pageSize: 100 })}`), placeholderData: (p) => p });
  return (
    <div className="space-y-6">
      <InviteStaff />
      <Panel title={`Users${users.data ? ` (${users.data.total})` : ""}`}>
        <div className="border-b border-border px-4 py-3">
          <FilterTabs value={role} onChange={setRole} options={[{ value: "", label: "All" }, ...(["SUPER_ADMIN", "ADMIN", "DEALER", "ENGINEER", "CUSTOMER"] as Role[]).map((r) => ({ value: r, label: roleLabel(r) }))]} />
        </div>
        {users.data?.items.length ? (
          <Table head={["Name", "Phone", "Email", "Role", "Status", ""]} minWidth={820}>
            {users.data.items.map((u) => (
              <tr key={u.id}>
                <td className={td}><p className="font-medium">{u.name}</p>{u.dealer && <p className="text-xs text-muted">{u.dealer.businessName}</p>}</td>
                <td className={`${td} font-mono text-xs`}>{u.phone}</td>
                <td className={`${td} text-muted`}>{u.email ?? "—"}</td>
                <td className={td}><Badge tone={u.role === "SUPER_ADMIN" || u.role === "ADMIN" ? "brand" : "neutral"}>{roleLabel(u.role)}</Badge></td>
                <td className={td}><StatusBadge status={u.status} /></td>
                <td className={`${td} text-right`}>
                  {u.role === "CUSTOMER" ? null : u.self ? <span className="text-xs text-muted">You</span> : <StaffAccess id={u.id} name={u.name} status={u.status} activationLink={u.activationLink} />}
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty>{users.isLoading ? "Loading…" : "No users match."}</Empty>
        )}
      </Panel>
    </div>
  );
}
