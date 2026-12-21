"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-store";
import { Alert, buttonClass, Skeleton } from "../ui";
import { AdminDashboard } from "./admin-dashboard";
import { DealerDashboard } from "./dealer-dashboard";
import { EngineerDashboard } from "./engineer-dashboard";

export function DashboardClient() {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/dashboard");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  const isAdmin = user.role === "SUPER_ADMIN" || user.role === "ADMIN";
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <p className="text-sm text-muted">{isAdmin ? (user.role === "SUPER_ADMIN" ? "Super admin" : "Admin") : user.role.charAt(0) + user.role.slice(1).toLowerCase()}</p>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      </div>
      {isAdmin && !user.totpEnabled && (
        <div className="mb-6"><Alert tone="info">Two-factor authentication is required for admins. Set it up via POST /auth/2fa/setup (settings screen coming next).</Alert></div>
      )}
      {isAdmin && <AdminDashboard />}
      {user.role === "DEALER" && <DealerDashboard />}
      {user.role === "ENGINEER" && <EngineerDashboard />}
      {user.role === "CUSTOMER" && (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="font-semibold">You&apos;re signed in.</p>
          <p className="mt-1 text-sm text-muted">Browse cars and send enquiries; dealers will contact you on {user.phone}.</p>
          <Link href="/used-cars" className={buttonClass("primary", "md", "mt-4")}>Browse cars</Link>
        </div>
      )}
    </div>
  );
}
