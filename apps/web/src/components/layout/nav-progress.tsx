"use client";
/**
 * Top progress bar for page changes.
 *
 * - Starts the instant an internal link is clicked (no waiting for the network), and the clicked link dims.
 * - A small car drives along the leading edge; it trickles toward 90% and never pretends to be done.
 * - Completes only when the new URL is showing AND no loading skeleton is left (lib/utils/nav-progress.ts).
 * - Slow navigations get a "Loading …" pill after 2.5 s, and Retry / dismiss after 8 s (or an offline note).
 * Cheap on old phones: one transform transition per step, updated a few times a second, no per-frame JS.
 */
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { RotateCw, X } from "lucide-react";
import { BASE_PATH } from "@/lib/utils/asset";
import { finishProgress, pageLabel, startProgress, useProgress } from "@/lib/utils/nav-progress";

type Phase = "idle" | "running" | "finishing";

export function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

const appPath = (pathname: string) => (BASE_PATH && pathname.startsWith(BASE_PATH) ? pathname.slice(BASE_PATH.length) || "/" : pathname);

/** Same shape as routeKey below, with any trailing slash (static export) removed so the two compare equal. */
const keyOf = (pathname: string, search: string) => `${pathname.replace(/\/$/, "") || "/"}?${new URLSearchParams(search)}`;

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const routeKey = keyOf(pathname, search);
  const { id, active, href, label, skeletons } = useProgress();

  const routeKeyRef = useRef(routeKey);
  const startKey = useRef<{ id: number; key: string } | null>(null);
  const busyLink = useRef<HTMLAnchorElement | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [value, setValue] = useState(0);
  const [instant, setInstant] = useState(true); // move without animating (resets)
  const [fadeOut, setFadeOut] = useState(false);
  const [slow, setSlow] = useState({ id: 0, level: 0 });
  const [dismissedId, setDismissedId] = useState(-1);
  const [offline, setOffline] = useState(() => typeof navigator !== "undefined" && !navigator.onLine);
  const running = useRef(false);

  useEffect(() => {
    routeKeyRef.current = routeKey;
  }, [routeKey]);

  // Start on internal link clicks (capture phase: before next/link handles the click) and on back/forward.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || "noProgress" in a.dataset || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page / #anchor
      busyLink.current?.removeAttribute("aria-busy");
      a.setAttribute("aria-busy", "true"); // dims the tapped link (globals.css) so the tap visibly registered
      busyLink.current = a;
      const nid = startProgress(url.href, pageLabel(appPath(url.pathname)));
      startKey.current = { id: nid, key: routeKeyRef.current }; // the route we're leaving
    }
    function onPop() {
      // #anchor jumps fire popstate too; the route stays the same, so nothing would ever finish the bar
      if (keyOf(appPath(location.pathname), location.search) === routeKeyRef.current) return;
      startProgress(location.href, pageLabel(appPath(location.pathname)));
    }
    const onNet = () => setOffline(!navigator.onLine);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("online", onNet);
    window.addEventListener("offline", onNet);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("online", onNet);
      window.removeEventListener("offline", onNet);
    };
  }, []);

  // A new navigation: remember which route we left, reset the bar, jump to 18% ("your tap registered"), then trickle.
  useEffect(() => {
    if (!active) return;
    if (startKey.current?.id !== id) startKey.current = { id, key: routeKeyRef.current };
    running.current = true;
    document.documentElement.classList.add("nav-busy");
    let kick = 0;
    const reset = requestAnimationFrame(() => {
      setPhase("running");
      setFadeOut(false);
      setInstant(true);
      setValue(0);
      kick = requestAnimationFrame(() => {
        setInstant(false);
        setValue(18);
      });
    });
    const trickle = setInterval(() => setValue((v) => Math.min(92, v + (92 - v) * (v < 50 ? 0.14 : 0.06))), 450);
    const slow1 = setTimeout(() => setSlow({ id, level: 1 }), 2500);
    const slow2 = setTimeout(() => setSlow({ id, level: 2 }), 8000);
    return () => {
      cancelAnimationFrame(reset);
      cancelAnimationFrame(kick);
      clearInterval(trickle);
      clearTimeout(slow1);
      clearTimeout(slow2);
    };
  }, [id, active]);

  // Arrived: URL changed and nothing is still showing a skeleton.
  useEffect(() => {
    if (active && startKey.current?.id === id && routeKey !== startKey.current.key && skeletons === 0) finishProgress();
  }, [active, id, routeKey, skeletons]);

  // Finish: snap to 100%, the car drives off, then fade out. Instant navigations show as one quick sweep.
  useEffect(() => {
    if (active || !running.current) return;
    running.current = false;
    busyLink.current?.removeAttribute("aria-busy");
    busyLink.current = null;
    document.documentElement.classList.remove("nav-busy");
    const snap = requestAnimationFrame(() => {
      setPhase("finishing");
      setInstant(false);
      setValue(100);
    });
    const fade = setTimeout(() => setFadeOut(true), 280);
    const done = setTimeout(() => {
      setPhase("idle");
      setFadeOut(false);
      setInstant(true);
      setValue(0);
    }, 620);
    return () => {
      cancelAnimationFrame(snap);
      clearTimeout(fade);
      clearTimeout(done);
    };
  }, [active]);

  const slowLevel = active && slow.id === id ? slow.level : 0;
  const showPill = slowLevel > 0 && dismissedId !== id;

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-5 overflow-x-clip"
        style={{ opacity: phase === "idle" || fadeOut ? 0 : 1, transition: fadeOut ? "opacity 300ms ease-out" : "none" }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{
            transform: `translate3d(${value - 100}%,0,0)`,
            transition: instant ? "none" : `transform ${phase === "finishing" ? 220 : 450}ms cubic-bezier(0.2, 0.7, 0.3, 1)`,
          }}
        >
          <div className="h-full w-full rounded-r-full bg-accent" />
          {/* glowing tip */}
          <div className="absolute right-0 top-0 h-[3px] w-20 rounded-full shadow-[0_0_10px_var(--accent),0_0_4px_var(--accent)]" />
          <MiniCar className={`nav-car absolute -right-1 top-[4px] h-3 w-[26px] text-foreground ${phase === "finishing" ? "nav-car-off" : ""}`} />
        </div>
      </div>

      {showPill && (
        <div
          role="status"
          aria-live="polite"
          className="theme-island animate-loader-in fixed left-1/2 top-[5.5rem] z-[70] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-foreground py-1.5 pl-4 pr-1.5 text-sm text-white shadow-[0_12px_30px_rgba(0,0,0,0.25)]"
        >
          <span className="nav-dots inline-flex gap-0.5" aria-hidden>
            <span /> <span /> <span />
          </span>
          <span className="truncate">
            {offline ? "You're offline. Waiting for a connection…" : slowLevel === 1 ? `Loading ${label ?? "page"}…` : "This is taking longer than usual."}
          </span>
          {slowLevel === 2 && href && (
            <button onClick={() => window.location.assign(href)} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 text-xs font-semibold text-white">
              <RotateCw className="h-3.5 w-3.5" aria-hidden /> Retry
            </button>
          )}
          <button onClick={() => setDismissedId(id)} aria-label="Hide loading message" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </>
  );
}

/** Side-view car that rides the leading edge of the bar. */
function MiniCar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 12" className={className} fill="currentColor" aria-hidden>
      <path d="M2 8.2c0-1.3.8-2.1 2-2.4l3.2-.8L10.4 2c.5-.4 1.1-.6 1.8-.6h4.4c.8 0 1.5.3 2 .9L21 5l2.3.6c1 .3 1.7 1.1 1.7 2.1V9H2V8.2Z" />
      <path d="M11.2 3.1 9 5h4.6V2.8h-1.4c-.4 0-.7.1-1 .3Zm3.6-.3V5h4.4l-1.6-1.8c-.3-.3-.6-.4-1-.4h-1.8Z" fill="var(--background)" />
      <circle cx="7" cy="9.3" r="2.2" />
      <circle cx="19.5" cy="9.3" r="2.2" />
      <circle cx="7" cy="9.3" r="0.9" fill="var(--background)" />
      <circle cx="19.5" cy="9.3" r="0.9" fill="var(--background)" />
    </svg>
  );
}
