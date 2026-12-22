"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { CarFront, ClipboardCheck, Home, IndianRupee, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/store/auth-store";

type Item = { href: string; label: string; icon: LucideIcon; match?: (p: string) => boolean };

function useItems(): Item[] {
  const { user } = useAuth();
  return [
    { href: "/", label: "Home", icon: Home, match: (p) => p === "/" },
    { href: "/marketplace", label: "Buy", icon: CarFront, match: (p) => p.startsWith("/used-cars") || p.startsWith("/marketplace") || p.startsWith("/compare") },
    { href: "/book", label: "Book PDI", icon: ClipboardCheck, match: (p) => p.startsWith("/book") || p.startsWith("/sample-report") },
    { href: "/sell", label: "Sell", icon: IndianRupee, match: (p) => p.startsWith("/sell") },
    user
      ? { href: "/dashboard", label: "Account", icon: LayoutDashboard, match: (p) => p.startsWith("/dashboard") }
      : { href: "/login", label: "Log in", icon: UserRound, match: (p) => p.startsWith("/login") },
  ];
}

function Bar({ pathname }: { pathname: string | null }) {
  const items = useItems();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="theme-island mx-auto flex max-w-md items-center justify-between gap-1 rounded-full bg-foreground p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
        {items.map(({ href, label, icon: Icon, match }) => {
          const active = pathname != null && !!match?.(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-12 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium transition-colors ${
                  active ? "bg-accent text-white" : "text-white/65 hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function LiveBar() {
  return <Bar pathname={usePathname()} />;
}

/** Mobile-only bottom navigation. The pathname is read inside Suspense so it doesn't block prerendering. */
export function BottomNav() {
  return (
    <Suspense fallback={<Bar pathname={null} />}>
      <LiveBar />
    </Suspense>
  );
}
