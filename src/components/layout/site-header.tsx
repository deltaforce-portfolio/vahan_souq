"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Phone, Search, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/store/auth-store";
import { api } from "@/lib/api/api";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/book", label: "Book PDI" },
  { href: "/marketplace", label: "Buy car" },
  { href: "/sell", label: "Sell car" },
  { href: "/loans", label: "Loans", wide: true },
  { href: "/insurance", label: "Insurance", wide: true },
  { href: "/guides", label: "Guides", wide: true },
  { href: "/become-dealer", label: "For dealers" },
];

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

const shadow = "shadow-[0_1px_2px_rgba(0,0,0,0.06)]";

export function SiteHeader() {
  const { user, ready, clear } = useAuth();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    clear();
    router.push("/");
  }

  return (
    // Solid, not frosted, on purpose: a backdrop blur on a sticky bar re-blurs the page under it on every scroll frame.
    <header className="sticky top-0 z-40 bg-background/95">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4">
        {/* left: search + nav */}
        <div className="flex items-center gap-7">
          <Link href="/used-cars" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground text-white transition-transform hover:scale-105" aria-label="Search cars">
            <Search className="h-4 w-4" />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-foreground/80 lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap transition-colors hover:text-foreground ${"wide" in n ? "hidden xl:inline" : ""}`}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <Logo />

        {/* right: help + account */}
        <div className="flex items-center justify-end gap-2">
          <ThemeToggle />
          <Link href="/#faq" className={`hidden h-10 items-center gap-2 rounded-full bg-surface pl-4 pr-1.5 text-sm font-medium transition-shadow hover:shadow-md md:inline-flex ${shadow}`}>
            Help
            <span className="grid h-7 w-7 place-items-center rounded-full border border-border"><Phone className="h-3.5 w-3.5" aria-hidden /></span>
          </Link>
          <div className="hidden md:block">
            {!ready ? (
              <span className="inline-block h-12 w-28" />
            ) : user ? (
              <div className={`flex items-center gap-1 rounded-full bg-surface p-1 pl-4 ${shadow}`}>
                <Link href="/dashboard" className="inline-flex items-center gap-3 text-sm font-semibold">
                  {user.name.split(" ")[0]}
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-white"><LayoutDashboard className="h-4 w-4" aria-hidden /></span>
                </Link>
                <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-background" aria-label="Log out">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link href="/login" className={`inline-flex h-12 items-center gap-3 rounded-full bg-surface p-1 pl-5 text-sm font-semibold transition-shadow hover:shadow-md ${shadow}`}>
                Log in
                <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-white"><UserRound className="h-4 w-4" aria-hidden /></span>
              </Link>
            )}
          </div>
          <button className="grid h-10 w-10 place-items-center rounded-full bg-surface md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mx-4 mb-3 rounded-3xl bg-surface p-3 shadow-lg md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-2xl px-3 py-2.5 font-medium hover:bg-background" onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard" className="block rounded-2xl px-3 py-2.5 font-semibold" onClick={() => setOpen(false)}>Dashboard</Link>
              <button onClick={logout} className="block px-3 py-2.5 text-muted">Log out</button>
            </>
          ) : (
            <Link href="/login" className="mt-2 flex h-11 items-center justify-center rounded-full bg-foreground font-semibold text-white" onClick={() => setOpen(false)}>Log in</Link>
          )}
        </nav>
      )}
    </header>
  );
}
