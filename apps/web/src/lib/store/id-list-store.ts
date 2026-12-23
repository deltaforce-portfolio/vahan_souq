"use client";
import { useSyncExternalStore } from "react";

const EMPTY: string[] = [];

/** A small list of ids kept in localStorage and shared across tabs and components. */
export function createIdListStore(key: string, max = Infinity) {
  const listeners = new Set<() => void>();
  let cache: string[] | null = null;

  function read(): string[] {
    if (cache) return cache;
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? "[]");
      cache = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, max) : [];
    } catch {
      cache = [];
    }
    return cache!;
  }
  function write(next: string[]) {
    cache = next;
    localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((l) => l());
  }
  function subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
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

  return {
    /** Adds or removes the id. Returns false when the list is full and nothing was added. */
    toggle(id: string): boolean {
      const cur = read();
      if (cur.includes(id)) return write(cur.filter((x) => x !== id)), true;
      if (cur.length >= max) return false;
      write([...cur, id]);
      return true;
    },
    remove(id: string) {
      write(read().filter((x) => x !== id));
    },
    clear() {
      write([]);
    },
    use() {
      return useSyncExternalStore(subscribe, read, () => EMPTY);
    },
  };
}
