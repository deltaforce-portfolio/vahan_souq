/** Layout pieces shared by the landing sections (server and client) and the inner pages. */
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/format";

export const display = "text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl";
export const mono = "font-mono text-xs uppercase tracking-[0.2em]";
/** Full-width page gutter: content runs edge to edge, with room to breathe on wide screens. */
export const wrap = "px-4 sm:px-6 lg:px-10 2xl:px-16";

/** Landing section heading row: label + title on the left, an optional "view all" link on the right. */
export function RowHead({ label, title, children, href, cta = "View all", onDark }: { label: string; title: React.ReactNode; children?: React.ReactNode; href?: string; cta?: string; onDark?: boolean }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-3xl">
        <p className={cn(mono, "inline-flex items-center gap-2", onDark ? "text-white/50" : "text-muted")}>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          {label}
        </p>
        <h2 className="mt-3 text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl lg:text-5xl">{title}</h2>
        {children && <p className={cn("mt-3 text-base sm:text-lg", onDark ? "text-white/65" : "text-muted")}>{children}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className={cn("inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full pl-4 pr-1 text-sm font-medium transition-shadow hover:shadow-md sm:self-auto", onDark ? "bg-white/10" : "bg-surface")}
        >
          {cta} <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-white"><ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></span>
        </Link>
      )}
    </div>
  );
}
