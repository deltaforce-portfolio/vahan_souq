"use client";
/**
 * Recently viewed cars: the last few car ids this browser opened, newest first. Kept on the device only
 * (like the shortlist), shared across tabs.
 */
import { useSyncExternalStore } from "react";

const KEY = "vs-recent-cars";
const MAX = 12;
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, MAX) : [];
  } catch {
    cache = [];
  }
  return cache;
}
function write(next: string[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: keep it for this visit */
  }
  listeners.forEach((l) => l());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** Moves the car to the front of the list (adding it if new). */
export function recordRecent(id: string) {
  const cur = read();
  if (cur[0] === id) return;
  write([id, ...cur.filter((x) => x !== id)].slice(0, MAX));
}
export const clearRecent = () => write([]);
export const useRecent = () => useSyncExternalStore(subscribe, read, () => EMPTY);
