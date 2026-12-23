"use client";
/**
 * Until every service opens (see lib/config/launch.ts) the header lists only what works today, and the rest sits
 * together here: one "Coming soon" menu on laptops, one group in the phone and tablet menu.
 */
import Link from "next/link";
import { CarFront, ChevronDown, IndianRupee, Landmark, ShieldCheck, Store, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/format";

type SoonItem = { href: string; label: string; hint: string; icon: LucideIcon; match: string[] };

export const SOON_NAV: SoonItem[] = [
  { href: "/marketplace", label: "Buy a car", hint: "Used cars with the 260-point report", icon: CarFront, match: ["/marketplace", "/used-cars", "/compare"] },
  { href: "/sell", label: "Sell your car", hint: "A price estimate and verified buyers", icon: IndianRupee, match: ["/sell"] },
  { href: "/loans", label: "Car loans", hint: "Your EMI and what you could borrow", icon: Landmark, match: ["/loans"] },
  { href: "/insurance", label: "Car insurance", hint: "Renewals and new policies", icon: ShieldCheck, match: ["/insurance"] },
  { href: "/become-dealer", label: "For dealers", hint: "List stock and answer enquiries", icon: Store, match: ["/become-dealer"] },
];

const isActive = (item: SoonItem, path: string) => item.match.some((m) => path === m || path.startsWith(`${m}/`));

/** Laptop: a button in the header row that opens the list. */
export function SoonMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const active = SOON_NAV.some((n) => isActive(n, pathname));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={box}
      className="relative"
      onBlur={(e) => {
        // tabbing past the last link closes the list
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="soon-menu"
        className={cn(
          "group relative inline-flex items-center gap-2 whitespace-nowrap py-2 text-[15px] pointer-coarse:py-3 transition-colors",
          active ? "font-semibold text-foreground" : open ? "text-foreground" : "text-foreground/70 hover:text-foreground",
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
        Coming soon
        <ChevronDown className={cn("-ml-0.5 h-4 w-4 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} aria-hidden />
        <span
          className={cn(
            "absolute inset-x-0 -bottom-0.5 h-0.5 origin-center rounded-full bg-accent transition-transform duration-300 motion-reduce:transition-none",
            active || open ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div id="soon-menu" className="menu-drop absolute left-1/2 top-full mt-4 w-[21rem] -translate-x-1/2 rounded-3xl border border-border bg-surface p-2 shadow-xl">
          <ul>
            {SOON_NAV.map((n) => {
              const current = isActive(n, pathname);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn("flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-background", current && "bg-background")}
                  >
                    <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", current ? "bg-accent text-white" : "bg-background text-foreground")}>
                      <n.icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium leading-tight">{n.label}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{n.hint}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mx-2.5 mt-1 border-t border-border pb-1.5 pt-2.5 text-[13px] text-muted">These open after our launch.</p>
        </div>
      )}
    </div>
  );
}

/** Phone and tablet: the same pages as one group under the open ones. */
export function SoonGroup({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  return (
    <div className="mt-1 border-t border-border px-2 pb-1 pt-3">
      <p id="soon-group" className="flex items-center gap-2 px-2 text-sm font-medium text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Coming soon
      </p>
      <ul aria-labelledby="soon-group" className="mt-2 grid grid-cols-2 gap-1.5 md:flex">
        {SOON_NAV.map((n) => {
          const current = isActive(n, pathname);
          return (
            <li key={n.href} className="last:col-span-2 md:flex-auto">
              <Link
                href={n.href}
                aria-current={current ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-2xl bg-background px-3 text-sm transition-colors",
                  current ? "font-semibold text-foreground" : "font-medium text-foreground/80 hover:text-foreground",
                )}
              >
                <n.icon className={cn("h-4 w-4 shrink-0 max-[359px]:hidden", current ? "text-accent" : "text-muted")} strokeWidth={1.75} aria-hidden />
                <span className="truncate">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
