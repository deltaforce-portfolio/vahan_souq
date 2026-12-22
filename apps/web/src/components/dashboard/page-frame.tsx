"use client";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/store/auth-store";
import type { Role } from "@/lib/types";
import { buttonClass } from "../common/ui";
import { findNav, labelFor } from "./nav";

/**
 * One dashboard section. Looks itself up in NAV by href for its title and who may open it, and
 * renders `children` with the user's role only if that role is allowed (the API enforces the same rules).
 * A sub-page (e.g. /dashboard/listings/new) passes its parent's `href` and narrows it with `title` and `roles`.
 */
export function DashboardPage({ href, title, roles, description, actions, children }: {
  href: string;
  title?: string;
  /** Narrows the NAV item's roles; can't widen them. */
  roles?: Role[];
  description?: ReactNode;
  actions?: ReactNode;
  children: (role: Role) => ReactNode;
}) {
  const user = useAuth((s) => s.user);
  const item = findNav(href);
  if (!user || !item) return null;
  const allowed = item.roles.includes(user.role) && (!roles || roles.includes(user.role));
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{allowed ? (title ?? labelFor(item, user.role)) : "No access"}</h1>
          {allowed && description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {allowed && actions}
      </div>
      {allowed ? (
        children(user.role)
      ) : (
        <div className="rounded-xl border border-border bg-surface p-10 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-muted" aria-hidden />
          <p className="mt-3 font-semibold">This section isn&apos;t available for your account.</p>
          <p className="mt-1 text-sm text-muted">Use the menu on the left to see what you can manage.</p>
          <Link href="/dashboard" className={buttonClass("primary", "md", "mt-5")}>Go to overview</Link>
        </div>
      )}
    </div>
  );
}
