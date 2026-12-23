/**
 * Shared layout for the login and dealer sign-up pages: a two-part pass. A dark stub on the left
 * (live readout of what is being filled in), a perforated tear line, and the form on the right.
 * On phones the stub sits on top and the tear line runs across.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/format";

export const mono = "font-mono text-xs uppercase tracking-[0.2em]";

/** Page frame: grid paper and the monospace document strip used across the site. */
export function PassPage({ strip, children }: { strip: [string, string, string]; children: ReactNode }) {
  return (
    <div className="grid-paper">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-2">
        <div className={cn(mono, "mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-foreground/15 pb-3 text-muted")}>
          <span>{strip[0]}</span>
          <span className="hidden sm:inline">{strip[1]}</span>
          <span>{strip[2]}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Pass({ stub, children }: { stub: ReactNode; children: ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-[2.25rem] lg:grid-cols-[0.82fr_1fr]">
      <aside className="theme-island relative flex flex-col bg-foreground p-6 text-white sm:p-8 lg:p-10">
        {stub}
        {/* perforation: dashed tear line with punched notches (desktop: right edge, mobile: bottom edge) */}
        <span className="pointer-events-none absolute inset-x-6 bottom-0 border-b-2 border-dashed border-white/20 lg:inset-x-auto lg:inset-y-8 lg:right-0 lg:border-b-0 lg:border-r-2" aria-hidden />
        <span className="pointer-events-none absolute -right-4 -top-4 hidden h-8 w-8 rounded-full bg-background lg:block" aria-hidden />
        <span className="pointer-events-none absolute -bottom-4 -right-4 hidden h-8 w-8 rounded-full bg-background lg:block" aria-hidden />
      </aside>
      <section className="bg-surface p-6 sm:p-8 lg:p-12">{children}</section>
    </div>
  );
}

/** Vertical status line on the stub. Steps before `current` are done (lime), `current` is red, the rest are open. */
export function StubSteps({ steps, current, className }: { steps: { label: string; note?: string }[]; current: number; className?: string }) {
  return (
    <ol className={className}>
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex items-baseline gap-4 border-l border-white/15 py-2.5 pl-6 last:border-transparent">
          <span
            className={cn(
              "absolute -left-[6px] top-[15px] h-3 w-3 rounded-full",
              i < current ? "bg-[#c3ea2a]" : i === current ? "bg-accent ring-4 ring-accent/25" : "border border-white/30 bg-foreground",
            )}
            aria-hidden
          />
          <span className="font-mono text-xs text-white/60">{String(i + 1).padStart(2, "0")}</span>
          <span>
            <span className={cn("block text-sm", i === current ? "font-medium text-white" : i < current ? "text-white/75" : "text-white/60")}>{s.label}</span>
            {s.note && <span className="block text-xs text-white/60">{s.note}</span>}
          </span>
          {i === current && <span className="sr-only">(current step)</span>}
        </li>
      ))}
    </ol>
  );
}

/** Underlined step/method tabs used on the form side. */
export function RuledTabs<T extends string | number>({
  items,
  value,
  onChange,
  label,
  role = "tablist",
}: {
  items: { id: T; label: string; disabled?: boolean }[];
  value: T;
  onChange?: (id: T) => void;
  label: string;
  role?: "tablist" | "progress";
}) {
  const asTabs = role === "tablist";
  return (
    <div className="grid border-b border-foreground/15" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }} role={asTabs ? "tablist" : undefined} aria-label={label}>
      {items.map((it) => {
        const active = it.id === value;
        const cls = cn(
          "-mb-px border-b-2 pb-3 text-left pointer-coarse:pt-4 font-mono text-xs uppercase tracking-[0.16em] transition-colors sm:text-xs",
          active ? "border-accent text-foreground" : "border-transparent text-muted",
          asTabs && !active && "hover:text-foreground",
        );
        return asTabs ? (
          <button key={String(it.id)} type="button" role="tab" aria-selected={active} disabled={it.disabled} onClick={() => onChange?.(it.id)} className={cls}>
            {it.label}
          </button>
        ) : (
          <span key={String(it.id)} aria-current={active ? "step" : undefined} className={cls}>
            {it.label}
          </span>
        );
      })}
    </div>
  );
}
