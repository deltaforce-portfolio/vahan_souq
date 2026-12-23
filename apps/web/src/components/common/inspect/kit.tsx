"use client";
/**
 * Shared pieces of the "inspection file" look used on the car page and the Buy car page:
 * striped tick bars, a ring gauge, pills, and the grey car stage with clickable inspection points.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CarDetail } from "@/lib/types";
import { cn } from "@/lib/utils/format";
import { CarArt, paintHex } from "../car/car-art";
import { Photo } from "../photo";

export type Section = NonNullable<CarDetail["inspection"]>["sections"][number];
export type Tone = "ok" | "attention" | "issue";

export const toneBg: Record<Tone, string> = { ok: "bg-ok", attention: "bg-amber-400", issue: "bg-accent" };
export const toneLabel: Record<Tone, string> = { ok: "All clear", attention: "Needs attention", issue: "Issue found" };

export function sectionTone(s: Section): Tone {
  return s.fail ? "issue" : s.attention ? "attention" : "ok";
}

export function inspectionTotals(sections: Section[]) {
  const t = sections.reduce((a, s) => ({ ok: a.ok + s.ok, attention: a.attention + s.attention, fail: a.fail + s.fail }), { ok: 0, attention: 0, fail: 0 });
  const checked = t.ok + t.attention + t.fail;
  const pct = (n: number) => (checked ? Math.round((n / checked) * 100) : 0);
  return { ...t, checked, okPct: pct(t.ok), attentionPct: pct(t.attention), failPct: pct(t.fail) };
}

/** Thick filled part, then thin ticks for the rest. */
export function TickBar({ pct, tone = "ok", className }: { pct: number; tone?: Tone | "dark"; className?: string }) {
  const fill = tone === "dark" ? "bg-foreground" : toneBg[tone];
  return (
    <div className={cn("relative h-2.5 w-full", className)} role="presentation">
      <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--tick)_0_1px,transparent_1px_4px)]" />
      <div className={cn("absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full", fill)} style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

/** Thin ring with a hatched centre; `pct` fills the arc in the accent colour. */
export function Ring({ pct, size = 150, children }: { pct: number; size?: number; children: ReactNode }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <defs>
          <pattern id="ring-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="3" stroke="var(--hatch)" strokeWidth="1" />
          </pattern>
        </defs>
        <circle cx="50" cy="50" r="44" fill="url(#ring-hatch)" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--ring-track)" strokeWidth="1" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function Pill({ active, className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-colors",
        active ? "bg-foreground text-white" : "border border-foreground/15 bg-transparent text-foreground hover:border-foreground/40",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-7 items-center whitespace-nowrap rounded-full border border-foreground/10 px-3 text-xs text-foreground/80", className)}>{children}</span>;
}

export function RoundIcon({ label, active, className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 place-items-center rounded-full transition-colors",
        active ? "bg-foreground text-white" : "bg-white text-foreground shadow-sm hover:bg-foreground hover:text-white",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** Where each inspection area sits on the car, as % of the car's own picture. */
const SPOTS: Record<string, [number, number]> = {
  ENGINE: [17, 47],
  EXTERIOR: [47, 24],
  INTERIOR: [58, 44],
  UNDERBODY: [25, 80],
  DOCUMENTS: [83, 56],
};

/** Fits the rect a contained image actually occupies inside its box, so points stay on the car. */
function useContainedRect(natural: { w: number; h: number } | null) {
  const box = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || !natural) return;
    const fit = () => {
      const bw = el.clientWidth, bh = el.clientHeight;
      const s = Math.min(bw / natural.w, bh / natural.h);
      const width = natural.w * s, height = natural.h * s;
      setRect({ left: (bw - width) / 2, top: (bh - height) / 2, width, height });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [natural]);
  return { box, rect };
}

export function CarStage({
  car,
  view = "studio",
  sections,
  active,
  onActive,
  className,
  watermark,
  priority,
  still,
  sizes = "(min-width: 1024px) 380px, 90vw",
}: {
  car: { title: string; brand: { name: string }; model: { name: string }; colour?: string | null; cutoutUrl?: string | null; coverUrl?: string | null };
  view?: "studio" | "photo";
  sections?: Section[] | null;
  active?: string | null;
  onActive?: (code: string | null) => void;
  className?: string;
  watermark?: boolean;
  priority?: boolean;
  /** Skip the slide-in, for cars the server already put on screen. */
  still?: boolean;
  /** How wide the stage is on screen, for picking the image file. */
  sizes?: string;
}) {
  const [loaded, setLoaded] = useState<{ src: string; w: number; h: number } | null>(null);
  const natural = loaded && loaded.src === car.cutoutUrl ? loaded : null;
  const { box, rect } = useContainedRect(natural);
  /** Also catches images that finished loading before hydration, when onLoad never fires. */
  const measure = (el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth && car.cutoutUrl && loaded?.src !== car.cutoutUrl) {
      setLoaded({ src: car.cutoutUrl, w: el.naturalWidth, h: el.naturalHeight });
    }
  };

  if (view === "photo" && car.coverUrl) {
    return (
      <div className={cn("relative overflow-hidden rounded-[1.6rem] bg-panel", className)}>
        <Photo src={car.coverUrl} alt={car.title} width={1200} height={800} sizes={sizes} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-[1.6rem] bg-[linear-gradient(180deg,var(--stage-top)_0%,var(--stage-mid)_62%,var(--stage-floor)_62%,var(--stage-floor-end)_100%)]", className)}>
      {watermark && (
        <span className="pointer-events-none absolute inset-x-0 top-4 select-none text-center text-[clamp(3rem,9vw,7rem)] font-black uppercase leading-none tracking-tighter text-white/60" aria-hidden>
          {car.model.name}
        </span>
      )}
      <div ref={box} className="absolute inset-x-[7%] bottom-[12%] top-[14%]">
        <span className="absolute inset-x-[8%] bottom-[-4%] h-[12%] rounded-[50%] bg-black/35 blur-xl" aria-hidden />
        {car.cutoutUrl ? (
          <Photo
            ref={measure}
            key={car.cutoutUrl}
            src={car.cutoutUrl}
            alt={car.title}
            width={1200}
            height={700}
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            onLoad={(e) => measure(e.currentTarget)}
            className={cn("absolute inset-0 h-full w-full object-contain", !still && "animate-car-in")}
          />
        ) : (
          <CarArt paint={paintHex(car.colour ?? null)} className="absolute inset-0 h-full w-full" title={car.title} />
        )}
        {sections && rect && (
          <div className="absolute" style={rect}>
            {sections.map((s) => {
              const [x, y] = SPOTS[s.code] ?? [50, 50];
              const tone = sectionTone(s);
              const on = active === s.code;
              const total = s.ok + s.attention + s.fail;
              return (
                <div key={s.code} className={cn("absolute -translate-x-1/2 -translate-y-1/2", on ? "z-20" : "z-10")} style={{ left: `${x}%`, top: `${y}%` }}>
                  <button
                    type="button"
                    onMouseEnter={() => onActive?.(s.code)}
                    onMouseLeave={() => onActive?.(null)}
                    onFocus={() => onActive?.(s.code)}
                    onBlur={() => onActive?.(null)}
                    onClick={() => onActive?.(on ? null : s.code)}
                    aria-label={`${s.title}: ${toneLabel[tone]}, ${s.ok} of ${total} checks passed`}
                    className="group relative grid h-7 w-7 place-items-center before:absolute before:-inset-2 before:content-['']"
                  >
                    <span className={cn("absolute h-5 w-5 rounded-full opacity-40", toneBg[tone], tone !== "ok" && "animate-ping")} aria-hidden />
                    <span className={cn("relative h-2.5 w-2.5 rounded-full ring-2 ring-white transition-transform group-hover:scale-125", toneBg[tone], on && "scale-125")} aria-hidden />
                  </button>
                  {on && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 mb-1 w-44 -translate-x-1/2 rounded-2xl bg-foreground px-3 py-2 text-white shadow-xl">
                      <p className="text-xs text-white/60">{toneLabel[tone]}</p>
                      <p className="text-xs font-semibold leading-tight">{s.title}</p>
                      <p className="mt-1 text-xs text-white/70">
                        {s.ok}/{total} passed{s.attention ? ` · ${s.attention} to watch` : ""}{s.fail ? ` · ${s.fail} issue` : ""}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
