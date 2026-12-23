/**
 * "Oh noo!" scene used by the error, not-found and connection-lost screens. The "Coming soon" pages use the same layout
 * with their own drawing.
 * The line drawing is two transparent images (car, runner) over a CSS ground line, so it scales
 * with the screen and flips to white lines in the dark theme.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/format";
import { asset } from "@/lib/utils/asset";

export function OhNoo({
  title = "Oh noo!",
  message,
  children,
  compact,
  className,
  headingLevel = 1,
  titleId,
  eyebrow,
  titleSize = "text-[clamp(3.2rem,13vw,8rem)]",
  scene,
}: {
  /** What the screen is about, in small type above the title. */
  eyebrow?: string;
  /** Font size of the full-page title; a longer title needs a smaller one. */
  titleSize?: string;
  /** Drawing under the buttons. Default: the car and runner. */
  scene?: ReactNode;
  titleId?: string;
  title?: string;
  message: ReactNode;
  /** Buttons, usually <SketchButton>s. */
  children?: ReactNode;
  /** Smaller version for inside a page section. */
  compact?: boolean;
  className?: string;
  headingLevel?: 1 | 2;
}) {
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className={cn("mx-auto flex w-full max-w-5xl flex-col items-center text-center", compact ? "py-8" : "min-h-[72vh] justify-center px-4 py-12 sm:py-16", className)}>
      {eyebrow && <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-muted" aria-hidden>{eyebrow}</p>}
      <H id={titleId} className={cn("relative inline-block font-black leading-[0.95] tracking-[-0.04em]", compact ? "text-[clamp(2.4rem,7vw,4rem)]" : titleSize)}>
        {eyebrow && <span className="sr-only">{eyebrow}: </span>}
        {title}
        <Burst className="absolute -right-[0.42em] -top-[0.32em] h-[0.55em] w-[0.55em]" />
      </H>
      <p className={cn("mt-4 max-w-xl text-balance leading-snug text-foreground/85", compact ? "text-base" : "text-[clamp(1.05rem,2.3vw,1.5rem)]")}>{message}</p>
      {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      {scene ?? <Scene className={compact ? "mt-8 max-w-2xl" : "mt-10 sm:mt-14"} />}
    </section>
  );
}

function Scene({ className }: { className?: string }) {
  return (
    <div className={cn("w-full select-none", className)} aria-hidden>
      <div className="flex items-end justify-between gap-[3%] px-[2%]">
        <Ink src={asset("/illustrations/oh-noo-car.webp")} ratio="775 / 265" className="oh-car w-[69%]" />
        <Ink src={asset("/illustrations/oh-noo-runner.webp")} ratio="279 / 277" className="oh-runner w-[25%]" />
      </div>
      <div className="h-[2px] rounded-full bg-foreground" />
    </div>
  );
}

/**
 * Draws a transparent line-art image as a stencil filled with the text colour, so the lines are
 * black in the light theme and white in the dark theme without any image filters.
 */
export function Ink({ src, ratio, className }: { src: string; ratio: string; className?: string }) {
  const mask = `url(${src}) center / contain no-repeat`;
  return <div className={cn("bg-foreground", className)} style={{ aspectRatio: ratio, WebkitMask: mask, mask }} />;
}

function Burst({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round">
      <path d="M7 17 5 3" />
      <path d="M15 23 27 11" />
      <path d="M19 32 35 29" />
    </svg>
  );
}

const sketch =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-foreground px-6 text-[15px] font-semibold transition-[transform,box-shadow] duration-150 hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-60";
const sketchTone = {
  primary: "bg-foreground text-white shadow-[4px_4px_0_0_var(--accent)] hover:shadow-[2px_2px_0_0_var(--accent)]",
  outline: "bg-surface text-foreground shadow-[4px_4px_0_0_var(--foreground)] hover:shadow-[2px_2px_0_0_var(--foreground)]",
};

/** Chunky outlined button with an offset "drawn" shadow, to match the line-art scene. */
export function SketchButton({ tone = "outline", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof sketchTone }) {
  return <button type="button" className={cn(sketch, sketchTone[tone], className)} {...props} />;
}

export function SketchLink({ tone = "outline", className, href, children }: { tone?: keyof typeof sketchTone; className?: string; href: string; children: ReactNode }) {
  return (
    <Link href={href} className={cn(sketch, sketchTone[tone], className)}>
      {children}
    </Link>
  );
}
