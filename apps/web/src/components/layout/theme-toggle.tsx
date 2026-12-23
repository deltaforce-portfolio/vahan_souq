"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/format";

export const THEME_KEY = "vs-theme";

/** Runs in <head> before paint so the page never flashes the wrong theme. */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

function subscribe(fn: () => void) {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const read = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function useTheme() {
  return useSyncExternalStore(subscribe, read, () => "light" as const);
}

function apply(t: "light" | "dark") {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* private mode */
  }
}

/**
 * Switches theme with a circular reveal spreading from `origin` (the button) where the browser
 * supports view transitions, a quick colour cross-fade elsewhere, and no animation for people
 * who prefer reduced motion.
 */
export function setTheme(t: "light" | "dark", origin?: { x: number; y: number }) {
  const root = document.documentElement;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(t);

  if (!document.startViewTransition) {
    root.classList.add("theme-fading");
    apply(t);
    setTimeout(() => root.classList.remove("theme-fading"), 450);
    return;
  }

  const x = origin?.x ?? innerWidth / 2;
  const y = origin?.y ?? 0;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("theme-switching");
  const vt = document.startViewTransition(() => apply(t));
  vt.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 600, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove("theme-switching"));
}

export function ThemeToggle({ className, withLabel }: { className?: string; withLabel?: boolean }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        setTheme(next, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-colors hover:bg-foreground hover:text-white",
        withLabel ? "px-4 text-sm font-medium" : "w-10",
        className,
      )}
    >
      <span key={theme} className="animate-theme-icon inline-flex">
        {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
      </span>
      {withLabel && (theme === "dark" ? "Light theme" : "Dark theme")}
    </button>
  );
}
