"use client";
/**
 * Site header: logo, text links, account. The current page carries a thin red underline; on hover the
 * underline draws in from the centre. Mobile and tablet get a plain dropdown list.
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, LayoutDashboard, LogOut, Phone, Search, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/store/auth-store";
import { signOut } from "@/lib/api/auth";
import { cn } from "@/lib/utils/format";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { SoonGroup, SoonMenu } from "./soon-menu";
import { ThemeToggle } from "./theme-toggle";

type NavItem = { href: string; label: string; match: string[]; wide?: boolean };

const LIVE_NAV: NavItem[] = [
  { href: "/book", label: "Book PDI", match: ["/book", "/sample-report"] },
  { href: "/marketplace", label: "Buy car", match: ["/marketplace", "/used-cars", "/compare"] },
  { href: "/sell", label: "Sell car", match: ["/sell"] },
  { href: "/loans", label: "Loans", match: ["/loans"], wide: true },
  { href: "/insurance", label: "Insurance", match: ["/insurance"], wide: true },
  { href: "/guides", label: "Guides", match: ["/guides"], wide: true },
  { href: "/become-dealer", label: "For dealers", match: ["/become-dealer"] },
];

/** Until every service opens: what visitors can use today. The rest is in ./soon-menu. */
const LAUNCH_NAV: NavItem[] = [
  { href: "/book", label: "Book PDI", match: ["/book"] },
  { href: "/sample-report", label: "Sample report", match: ["/sample-report"] },
  { href: "/guides", label: "Guides", match: ["/guides"] },
];

const NAV = ALL_SERVICES_LIVE ? LIVE_NAV : LAUNCH_NAV;

const isActive = (n: NavItem, path: string) => n.match.some((m) => path === m || path.startsWith(`${m}/`));

export function Logo({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2 text-xl font-bold tracking-tight ${onDark ? "text-white" : "text-foreground"} ${className}`}>
      <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[0.7rem] bg-accent" aria-hidden>
        <span className="absolute -bottom-3 -left-1 h-7 w-12 rounded-[50%] border-[3px] border-white/90" />
        <span className="absolute -bottom-5 -left-1 h-7 w-12 rounded-[50%] border-[3px] border-white/60" />
      </span>
      Vahan Souq<span className="-ml-1.5 text-accent">.</span>
    </Link>
  );
}

export function SiteHeader() {
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function logout() {
    await signOut();
    setOpen(false);
    router.push("/");
  }

  return (
    // Solid, not frosted, on purpose: a backdrop blur on a sticky bar re-blurs the page under it on every scroll frame.
    <header className="header-lift sticky top-0 z-40 bg-background/95">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:gap-8">
        <Logo className="shrink-0 max-[359px]:text-lg" />

        <nav aria-label="Main" className={cn("hidden flex-1 items-center justify-center", ALL_SERVICES_LIVE ? "gap-7" : "gap-9", "lg:flex")}>
          {NAV.map((n) => {
            const active = isActive(n, pathname);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative whitespace-nowrap py-2 text-[15px] pointer-coarse:py-3 transition-colors",
                  active ? "font-semibold text-foreground" : "text-foreground/70 hover:text-foreground",
                  n.wide && "hidden xl:block",
                )}
              >
                {n.label}
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-0.5 origin-center rounded-full bg-accent transition-transform duration-300 motion-reduce:transition-none",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                  aria-hidden
                />
              </Link>
            );
          })}
          {!ALL_SERVICES_LIVE && <SoonMenu pathname={pathname} />}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-0">
          {ALL_SERVICES_LIVE && (
            <Link href="/used-cars" aria-label="Search cars" className="grid h-10 w-10 place-items-center rounded-full text-foreground/80 transition-colors hover:bg-surface hover:text-foreground">
              <Search className="h-[18px] w-[18px]" />
            </Link>
          )}
          <ThemeToggle />
          <Link href="/#faq" className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-foreground md:inline-flex lg:hidden xl:inline-flex">
            <Phone className="h-4 w-4" aria-hidden /> Help
          </Link>
          <span className="mx-1 hidden h-6 w-px bg-border md:block" aria-hidden />
          <div className="hidden md:block">
            {!ready ? (
              <span className="inline-block h-10 w-24" />
            ) : user ? (
              <div className="flex items-center gap-1">
                <Link href="/dashboard" className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90">
                  <LayoutDashboard className="h-4 w-4" aria-hidden /> {user.name.split(" ")[0]}
                </Link>
                <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-foreground" aria-label="Log out" title="Log out">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link href="/login" className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90">
                <UserRound className="h-4 w-4" aria-hidden /> Log in
              </Link>
            )}
          </div>

          {/* menu button: two bars that fold into a cross */}
          <button
            ref={menuButton}
            type="button"
            className={cn("relative grid h-10 w-10 place-items-center rounded-full lg:hidden", open ? "bg-foreground text-white" : "bg-surface")}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Menu"}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            <span className={cn("absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-300", open ? "rotate-45" : "-translate-y-[3px]")} />
            <span className={cn("absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-300", open ? "-rotate-45" : "translate-y-[3px]")} />
          </button>
        </div>
      </div>

      {open && (
        <div id="site-menu" className="menu-drop mx-3 mb-3 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl bg-surface p-2 shadow-xl lg:hidden">
          <nav aria-label="Main" className="grid">
            {NAV.map((n) => {
              const active = isActive(n, pathname);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3 transition-colors hover:bg-background",
                    active ? "font-semibold text-foreground" : "font-medium text-foreground/80",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className={cn("h-4 w-0.5 rounded-full", active ? "bg-accent" : "bg-transparent")} aria-hidden />
                    {n.label}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
                </Link>
              );
            })}
            {!ALL_SERVICES_LIVE && <SoonGroup pathname={pathname} onNavigate={() => setOpen(false)} />}
          </nav>
          <div className="mt-1 grid grid-cols-2 gap-2 border-t border-border px-1 pt-3 md:hidden">
            <Link href="/#faq" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-background text-sm font-medium">
              <Phone className="h-4 w-4" aria-hidden /> Help
            </Link>
            {user ? (
              <Link href="/dashboard" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-white">
                <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
              </Link>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-white">
                <UserRound className="h-4 w-4" aria-hidden /> Log in
              </Link>
            )}
            {user && (
              <button onClick={logout} className="col-span-2 flex h-10 items-center justify-center gap-2 text-sm text-muted">
                <LogOut className="h-4 w-4" aria-hidden /> Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
