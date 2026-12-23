/**
 * Shared state for the top navigation progress bar (components/layout/nav-progress.tsx).
 *
 * A navigation starts when an internal link is clicked (or startProgress() is called for router.push).
 * It finishes only when the URL has changed AND no loading skeleton is on screen, so the bar keeps going
 * while a skeleton stands in for the page and completes the moment the real content replaces it.
 */
import { useSyncExternalStore } from "react";

export interface ProgressState {
  /** Navigation in flight (id changes per navigation, so the bar can restart cleanly). */
  id: number;
  active: boolean;
  /** Where we're going, as a full URL, for the Retry button. */
  href: string | null;
  /** Human name of the destination, e.g. "Used cars in Chennai". */
  label: string | null;
  /** Loading skeletons currently mounted anywhere on the page. */
  skeletons: number;
}

let state: ProgressState = { id: 0, active: false, href: null, label: null, skeletons: 0 };
const listeners = new Set<() => void>();
const SERVER_STATE = state;

function set(next: Partial<ProgressState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Starts (or restarts) the bar; returns the navigation id. Call before router.push() for programmatic navigations. */
export function startProgress(href: string, label?: string): number {
  set({ id: state.id + 1, active: true, href, label: label ?? null });
  return state.id;
}

export function getProgress(): ProgressState {
  return state;
}

export function finishProgress() {
  if (state.active) set({ active: false });
}

/** Called by every skeleton while it's mounted; returns the cleanup for useEffect. */
export function registerSkeleton() {
  set({ skeletons: state.skeletons + 1 });
  return () => set({ skeletons: Math.max(0, state.skeletons - 1) });
}

export function useProgress() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getProgress,
    () => SERVER_STATE,
  );
}

/** Friendly name of an app path (base path already removed), for the "Still loading …" message. */
export function pageLabel(path: string): string {
  const p = path.replace(/\/+$/, "") || "/";
  const title = (s: string) => decodeURIComponent(s).replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  if (p === "/") return "Home";
  if (p === "/used-cars") return "Used cars";
  if (p === "/marketplace") return "Marketplace";
  if (p === "/compare") return "Compare";
  if (p === "/login") return "Log in";
  if (p === "/dashboard") return "Dashboard";
  if (p === "/become-dealer") return "Dealer sign-up";
  const city = p.match(/^\/used-cars\/([^/]+)$/);
  if (city) return `Used cars in ${title(city[1])}`;
  if (/^\/used-cars\/[^/]+\/[^/]+$/.test(p)) return "Car details";
  return "Page";
}
