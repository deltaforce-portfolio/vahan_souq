"use client";
/** Small pieces shared by the auth flows: countdowns, the demo "inbox" note, and error handling for codes. */
import { useEffect, useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api/api";
import { cn } from "@/lib/utils/format";

/** A seconds countdown: `[left, start]`. */
export function useCountdown(): [number, (seconds: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, (s: number) => setLeft(Math.max(0, Math.ceil(s)))];
}

export const fmtWait = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Demo-only note standing in for the SMS or email the real API sends. Renders nothing when the API
 * doesn't supply a demo value, which is always the case in production.
 */
export function DemoInbox({ label, children, className }: { label: string; children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p className={cn("inline-flex flex-wrap items-center gap-x-2 rounded-full bg-foreground/[0.06] px-3 py-1.5 text-xs text-muted", className)}>
      <span className="font-mono uppercase tracking-[0.14em]">Demo {label}</span>
      <span className="font-mono font-semibold text-foreground">{children}</span>
    </p>
  );
}

/** The message to show for a failed auth call, with tries left or the wait added where the API gives them. */
export function describeError(e: unknown, fallback = "Something went wrong. Please try again.") {
  if (!(e instanceof ApiError)) return fallback;
  const left = e.body?.attempts_left;
  if (typeof left === "number") return `${e.message} ${left} ${left === 1 ? "try" : "tries"} left.`;
  return e.message;
}

/** True when the challenge is gone (expired, used, or too many wrong codes) and the user must start that step again. */
export const challengeGone = (e: unknown) => e instanceof ApiError && (e.code === "challenge_expired" || e.code === "registration_expired");
