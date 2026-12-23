"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { CarFront, ClipboardCheck, Home, IndianRupee, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/store/auth-store";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

type Item = { href: string; label: string; icon: LucideIcon; match?: (p: string) => boolean; soon?: boolean };

function useItems(): Item[] {
  const { user } = useAuth();
  return [
    { href: "/", label: "Home", icon: Home, match: (p) => p === "/" },
    { href: "/marketplace", label: "Buy", icon: CarFront, match: (p) => p.startsWith("/used-cars") || p.startsWith("/marketplace") || p.startsWith("/compare"), soon: !ALL_SERVICES_LIVE },
    { href: "/book", label: "Book PDI", icon: ClipboardCheck, match: (p) => p.startsWith("/book") || p.startsWith("/sample-report") },
    { href: "/sell", label: "Sell", icon: IndianRupee, match: (p) => p.startsWith("/sell"), soon: !ALL_SERVICES_LIVE },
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
      <ul className="theme-island mx-auto flex h-12 max-w-md items-center justify-between rounded-full bg-foreground px-1 shadow-[0_6px_20px_rgba(0,0,0,0.22)]">
        {items.map(({ href, label, icon: Icon, match, soon }) => {
          const active = pathname != null && !!match?.(pathname);
          return (
            <li key={href} className="flex-1">
              {/* the link fills the bar's full height, so it stays easy to tap; the red pill inside it is slimmer */}
              <Link href={href} aria-current={active ? "page" : undefined} className="flex h-12 items-center">
                <span
                  className={`flex h-10 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium leading-[13px] transition-colors ${
                    active ? "bg-accent text-white" : "text-white/65 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-[3px]">
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} aria-hidden />
                    {/* not on the open page, which says "Coming soon" itself */}
                    {soon && !active && <span className="text-[10px] font-semibold leading-none text-accent">Soon</span>}
                  </span>
                  {label}
                </span>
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
