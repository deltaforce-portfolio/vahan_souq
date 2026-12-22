"use client";
/**
 * One component per dashboard route. Each wraps DashboardPage (title + access check against NAV) and
 * picks the content for the signed-in role, so a page shared by admins and dealers shows each only their own tools.
 */
import { useAuth } from "@/lib/store/auth-store";
import { Suspense } from "react";
import { Badge, Skeleton } from "../common/ui";
import { AdminDealers } from "./admin/dealers";
import { AdminInspections, AdminLeads, AdminRequests, AdminUsers } from "./admin/lists";
import { AdminListings } from "./admin/listings";
import { AdminOverview } from "./admin/overview";
import { Panel } from "./common";
import { CustomerEnquiries, CustomerOverview, CustomerRequests, CustomerSaved } from "./customer";
import { AddCarButton, DealerInventory } from "./dealer/inventory";
import { AddCarWizard, EditCarWizard } from "./dealer/add-car";
import { DealerLeads } from "./dealer/leads";
import { DealerOverview } from "./dealer/overview";
import { DealerPlan } from "./dealer/plan";
import { EngineerJobs, EngineerOverview } from "./engineer";
import { ADMINS, roleLabel } from "./nav";
import { DashboardPage } from "./page-frame";

const isAdmin = (role: string) => (ADMINS as string[]).includes(role);

export function OverviewSection() {
  const name = useAuth((s) => s.user?.name);
  const role = useAuth((s) => s.user?.role);
  return (
    <DashboardPage href="/dashboard" description={`Welcome back${name && name !== "Customer" ? `, ${name}` : ""}.`} actions={role === "DEALER" && <AddCarButton />}>
      {(role) => (isAdmin(role) ? <AdminOverview /> : role === "DEALER" ? <DealerOverview /> : role === "ENGINEER" ? <EngineerOverview /> : <CustomerOverview />)}
    </DashboardPage>
  );
}

export function ListingsSection() {
  const admin = useIsAdmin();
  return (
    <DashboardPage
      href="/dashboard/listings"
      description={admin ? "Approve new cars and manage every listing on the site." : "Your cars and their status. Mark them booked or sold as deals close."}
      actions={!admin && <AddCarButton />}
    >
      {(role) => (isAdmin(role) ? <AdminListings /> : <DealerInventory />)}
    </DashboardPage>
  );
}

export function EditCarSection() {
  return (
    <DashboardPage href="/dashboard/listings" title="Edit car" roles={["DEALER"]} description="Update the details. A car that was sent back goes to our team again when you resubmit.">
      {/* EditCarWizard reads ?id=, which needs a Suspense boundary to prerender */}
      {() => (
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <EditCarWizard />
        </Suspense>
      )}
    </DashboardPage>
  );
}

export function AddCarSection() {
  return (
    <DashboardPage href="/dashboard/listings" title="Add a car" roles={["DEALER"]} description="Five quick steps. Our team checks the car before it goes live.">
      {() => <AddCarWizard />}
    </DashboardPage>
  );
}

export function DealersSection() {
  return (
    <DashboardPage href="/dashboard/dealers" description="Review KYC, approve dealers onto a plan, and suspend or re-activate accounts.">
      {() => <AdminDealers />}
    </DashboardPage>
  );
}

export function LeadsSection() {
  return (
    <DashboardPage href="/dashboard/leads" description={useIsAdmin() ? "Every buyer enquiry across all dealers." : "Buyers who enquired on your cars. View their number and move each lead along."}>
      {(role) => (isAdmin(role) ? <AdminLeads /> : <DealerLeads />)}
    </DashboardPage>
  );
}

export function InspectionsSection() {
  return (
    <DashboardPage href="/dashboard/inspections" description={useIsAdmin() ? "Certification and re-inspection jobs across all engineers." : "Jobs assigned to you. Accept or decline, then navigate to the car."}>
      {(role) => (isAdmin(role) ? <AdminInspections /> : <EngineerJobs />)}
    </DashboardPage>
  );
}

export function RequestsSection() {
  return (
    <DashboardPage href="/dashboard/requests" description={useIsAdmin() ? "Call-back requests from the website: PDI, certification, selling, loans and insurance." : "Services you asked us to call you about."}>
      {(role) => (isAdmin(role) ? <AdminRequests /> : <CustomerRequests />)}
    </DashboardPage>
  );
}

export function UsersSection() {
  return (
    <DashboardPage href="/dashboard/users" description="Everyone with an account.">
      {() => <AdminUsers />}
    </DashboardPage>
  );
}

export function EnquiriesSection() {
  return (
    <DashboardPage href="/dashboard/enquiries" description="Cars you asked dealers about, and where each one stands.">
      {() => <CustomerEnquiries />}
    </DashboardPage>
  );
}

export function SavedSection() {
  return (
    <DashboardPage href="/dashboard/saved" description="Cars you saved on this device.">
      {() => <CustomerSaved />}
    </DashboardPage>
  );
}

export function PlanSection() {
  return (
    <DashboardPage href="/dashboard/plan" description="Your KYC status, subscription and listing allowance.">
      {() => <DealerPlan />}
    </DashboardPage>
  );
}

export function AccountSection() {
  const user = useAuth((s) => s.user);
  return (
    <DashboardPage href="/dashboard/account" description="The details you sign in with.">
      {() =>
        user && (
          <Panel title="Profile">
            <dl className="divide-y divide-border text-sm">
              <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Name</dt><dd className="font-medium">{user.name}</dd></div>
              <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Mobile</dt><dd className="font-mono">{user.phone}</dd></div>
              <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Email</dt><dd>{user.email ?? "—"}</dd></div>
              <div className="flex items-center justify-between gap-4 px-4 py-3"><dt className="text-muted">Account type</dt><dd><Badge>{roleLabel(user.role)}</Badge></dd></div>
              <div className="flex justify-between gap-4 px-4 py-3"><dt className="text-muted">Two-factor authentication</dt><dd>{user.totpEnabled ? "On" : "Off"}</dd></div>
            </dl>
            <p className="border-t border-border px-4 py-2 text-xs text-muted">Editing your profile and changing your password are coming in a later build.</p>
          </Panel>
        )
      }
    </DashboardPage>
  );
}

function useIsAdmin() {
  const role = useAuth((s) => s.user?.role);
  return !!role && isAdmin(role);
}
