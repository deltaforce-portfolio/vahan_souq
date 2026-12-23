"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api/api";
import { signOut } from "@/lib/api/auth";
import { useAuth } from "@/lib/store/auth-store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils/format";
import { Logo } from "../layout/site-header";
import { SkipLink } from "../layout/skip-link";
import { ThemeToggle } from "../layout/theme-toggle";
import { Skeleton } from "../common/ui";
import { useDialog } from "../common/ui/use-dialog";
import { ADMINS, labelFor, navFor, roleLabel, type CountKey } from "./nav";

/** Shape of GET /reports/dashboard for admins and dealers (each gets its own subset). */
export interface ReportDash {
  totalCars?: number; live?: number; pending?: number; inspection?: number; sold?: number; leadsToday?: number; slaBreached?: number;
  activeDealers?: number; pendingDealers?: number; openInspections?: number; newRequests?: number;
  myCars?: number; leads?: number; newLeads?: number;
}

/** Shared by the sidebar badges and the overview pages, so they read the same cached numbers. */
export function useReportDash(role: Role | undefined) {
  return useQuery({ queryKey: ["dash"], queryFn: () => api<ReportDash>("/reports/dashboard"), enabled: !!role && (ADMINS.includes(role) || role === "DEALER") });
}

function useCounts(role: Role): Partial<Record<CountKey, number>> {
  const d = useReportDash(role).data;
  if (!d) return {};
  return { pendingCars: d.pending, pendingDealers: d.pendingDealers, newRequests: d.newRequests, newLeads: d.newLeads };
}

function SideNav({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  const counts = useCounts(role);
  const items = navFor(role);
  const groups = [
    { key: "main", title: "Manage", items: items.filter((i) => i.group === "main") },
    { key: "account", title: "Account", items: items.filter((i) => i.group === "account") },
  ];
  return (
    <nav aria-label="Dashboard" className="space-y-6">
      {groups.map((g) => (
        <div key={g.key}>
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{g.title}</p>
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname?.startsWith(item.href);
              const count = item.count ? counts[item.count] : undefined;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors pointer-coarse:py-3",
                      active ? "bg-foreground text-background" : "text-foreground/75 hover:bg-background hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="flex-1 truncate">{labelFor(item, role)}</span>
                    {!!count && (
                      <span className={cn("min-w-5 rounded-full px-1.5 text-center text-xs font-bold leading-5", active ? "bg-background text-foreground" : "bg-accent text-white")}>
                        {count}
                        <span className="sr-only"> waiting</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function UserBlock({ onLogout }: { onLogout: () => void }) {
  const user = useAuth((s) => s.user)!;
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex items-center gap-3 px-1">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-white" aria-hidden>
          {user.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted">{roleLabel(user.role)}</p>
        </div>
        <ThemeToggle />
      </div>
      <div className="flex gap-2">
        <Link href="/" className="flex h-9 pointer-coarse:h-11 flex-1 items-center justify-center gap-1 rounded-full border border-border text-xs font-semibold hover:bg-background">
          View site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
        <button onClick={onLogout} className="flex h-9 pointer-coarse:h-11 flex-1 items-center justify-center gap-1 rounded-full border border-border text-xs font-semibold text-muted hover:bg-background hover:text-foreground">
          <LogOut className="h-3.5 w-3.5" aria-hidden /> Log out
        </button>
      </div>
    </div>
  );
}

/** Signed-in area: sidebar menu for the user's role on the left, the section on the right. */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname ?? "/dashboard")}`);
  }, [ready, user, router, pathname]);

  const drawer = useDialog<HTMLDivElement>(open, () => setOpen(false));

  async function logout() {
    await signOut();
    router.push("/");
  }

  // Still restoring the session (always the case while Next prerenders). Keep {children} in the tree anyway:
  // each page guards itself (DashboardPage renders nothing without a user), and a layout that leaves out its
  // children makes Next drop the page segment and skip its instant-navigation check.
  if (!ready || !user) {
    return (
      <div className="flex min-h-screen">
        <div className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block" />
        <div className="flex-1 space-y-4 p-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-24 w-full" />
          {children}
        </div>
      </div>
    );
  }

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-1 pt-1"><Logo /></div>
      <div className="flex-1 overflow-y-auto"><SideNav role={user.role} onNavigate={onNavigate} /></div>
      <UserBlock onLogout={logout} />
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <SkipLink />
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-surface lg:block">{sidebar()}</aside>

      {/* mobile drawer */}
      {open && (
        <div ref={drawer} tabIndex={-1} className="no-focus-ring fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-surface shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-background" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {sidebar(() => setOpen(false))}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-background" aria-label="Open menu" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <Logo className="text-lg" />
          <span className="w-10" />
        </header>
        <main id="main" tabIndex={-1} className="no-focus-ring flex-1 scroll-mt-20 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
