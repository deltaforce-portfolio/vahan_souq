/**
 * Sections specific to the /sell page; the generic ones (hero, § sections, status line, checklist, FAQ)
 * come from ../finance/sections.
 */
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/format";
import { mono } from "../landing/sections";
import { SELL_PATHS } from "./content";

/** The two ways to sell, as two columns of one ruled sheet. The certified path carries the IQ fee. */
export function SellPaths() {
  return (
    <>
      <div className="grid gap-px overflow-hidden rounded-[1.75rem] bg-foreground/10 md:grid-cols-2">
        {SELL_PATHS.map((p, i) => (
          <article key={p.code} className="flex flex-col bg-surface p-6 sm:p-8">
            <p className={cn(mono, "flex items-baseline justify-between gap-3 text-muted")}>
              <span>
                Path {String.fromCharCode(65 + i)} <span className="mx-1 opacity-50">/</span> <span className="font-bold text-accent">{p.code}</span>
              </span>
              {i === 0 && <span>Optional</span>}
            </p>
            <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em]">{p.title}</h3>
            <p className="mt-2 text-muted">{p.lede}</p>
            <ul className="mt-6 border-t border-foreground/15">
              {p.items.map((item, j) => (
                <li key={item} className="grid grid-cols-[2.5rem_1fr] gap-2 border-b border-foreground/15 py-3 text-sm">
                  <span className="font-mono text-xs font-bold text-accent">{String(j + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              {p.price && (
                <p className="mb-5 flex items-baseline gap-2">
                  <span className="font-mono text-4xl font-bold tracking-[-0.05em]">{p.price}</span>
                  <span className="text-sm text-muted">per car, plus GST</span>
                </p>
              )}
              <Link
                href={p.cta.href}
                className={cn(
                  "group inline-flex h-14 w-full items-center justify-between rounded-full pl-6 pr-1.5 font-semibold transition-colors",
                  i === 0 ? "bg-accent text-white hover:bg-accent-hover" : "border border-foreground/20 hover:border-foreground",
                )}
              >
                {p.cta.label}
                <span className={cn("grid h-11 w-11 place-items-center rounded-full transition-transform group-hover:translate-x-0.5", i === 0 ? "bg-white/15" : "bg-foreground/5")}>
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </span>
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">You can do both: certify the car, then list it with the badge and the report attached.</p>
      <Link href="/become-dealer" className="group mt-8 inline-flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.16em]">
        Selling many cars? Become a dealer
        <span className="grid h-9 w-9 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </Link>
    </>
  );
}
