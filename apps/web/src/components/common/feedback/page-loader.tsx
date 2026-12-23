"use client";
/**
 * Loading screens.
 *
 * Every page gets a skeleton shaped like the page that's coming, so nothing jumps when the content lands.
 * RouteSkeleton (used by the loading.tsx files) picks the right one from the URL being opened.
 * Skeletons wait 150 ms before appearing (fast loads never flash) and breathe with ONE opacity pulse on the
 * whole block instead of a shimmer per element, which is far cheaper on old phones. While a skeleton is on
 * screen the top progress bar (nav-progress.tsx) keeps running; it completes when the real page replaces it.
 * The brand loader (PageLoader) is only the fallback for pages without a skeleton of their own.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/format";
import { BASE_PATH } from "@/lib/utils/asset";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";
import { registerSkeleton, useProgress } from "@/lib/utils/nav-progress";

/** Wrapper for every skeleton: delayed fade-in, one shared pulse, screen-reader status, holds the progress bar. */
function Skeleton({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  useEffect(() => registerSkeleton(), []);
  return (
    <div role="status" aria-label={label} aria-busy="true" className={cn("skeleton-in", className)}>
      <div className="skeleton-pulse" aria-hidden>
        {children}
      </div>
    </div>
  );
}

/** Grey placeholder block: pill-shaped unless the caller gives its own corner radius. */
const S = ({ className = "" }: { className?: string }) => <div className={cn("skel", /\brounded-/.test(className) ? "" : "rounded-full", className)} />;

/** Simple car outline built from blocks, for hero stages. */
function CarShape({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-[16/7]", className)}>
      <S className="absolute left-[24%] top-[8%] h-[38%] w-[46%] rounded-t-[45%] rounded-b-none" />
      <S className="absolute inset-x-0 top-[38%] h-[40%] rounded-[1.5rem]" />
      <S className="absolute bottom-0 left-[14%] aspect-square h-[36%] ring-4 ring-[var(--panel)]" />
      <S className="absolute bottom-0 right-[14%] aspect-square h-[36%] ring-4 ring-[var(--panel)]" />
    </div>
  );
}

/** Same footprint as components/common/car/car-card.tsx. */
function CardSkel({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] bg-surface", className)}>
      <S className="aspect-[16/11] w-full rounded-none" />
      <div className="p-4">
        <S className="h-3 w-10" />
        <S className="mt-2 h-4 w-3/4" />
        <div className="mt-3 flex gap-1.5"><S className="h-5 w-14 rounded-md" /><S className="h-5 w-12 rounded-md" /><S className="h-5 w-14 rounded-md" /></div>
        <div className="mt-4 flex items-end justify-between border-t border-dashed border-border pt-3">
          <div><S className="h-6 w-20" /><S className="mt-1.5 h-3 w-24" /></div>
          <S className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

function RailSkel() {
  return (
    <div className="py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><S className="h-8 w-52 rounded-xl" /><S className="mt-2 h-3.5 w-40" /></div>
        <S className="h-10 w-28" />
      </div>
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <CardSkel key={i} className="w-[78%] shrink-0 sm:w-[calc((100%-0.75rem)/2)] lg:w-[calc((100%-2.25rem)/4)]" />
        ))}
      </div>
    </div>
  );
}

function Mark() {
  return (
    <span className="relative grid h-14 w-14 place-items-center" aria-hidden>
      <span className="animate-loader-ring absolute inset-0 rounded-[1.1rem] bg-accent" />
      <span className="relative grid h-14 w-14 place-items-center overflow-hidden rounded-[1.1rem] bg-accent shadow-[0_10px_30px_-10px_var(--accent)]">
        <span className="absolute -bottom-4 -left-1.5 h-10 w-[4.5rem] rounded-[50%] border-[4px] border-white/90" />
        <span className="absolute -bottom-7 -left-1.5 h-10 w-[4.5rem] rounded-[50%] border-[4px] border-white/60" />
      </span>
    </span>
  );
}

/** Brand loader: only for pages that have no skeleton (login, dashboard, compare …). */
export function PageLoader({ label = "Loading", className }: { label?: string; className?: string }) {
  useEffect(() => registerSkeleton(), []);
  return (
    <div role="status" aria-live="polite" className={cn("animate-loader-in flex min-h-[60vh] flex-col items-center justify-center gap-6", className)}>
      <Mark />
      <div className="flex flex-col items-center gap-3">
        <p className="text-lg font-semibold tracking-tight">
          Vahan Souq<span className="text-accent">.</span>
        </p>
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-foreground/10">
          <div className="animate-loader-bar h-full w-2/5 rounded-full bg-foreground" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted">{label}</p>
      </div>
    </div>
  );
}

/** Mirrors the home page (inspection landing): document strip, big headline + number-plate card, annotated car. */
export function HomeSkeleton() {
  return (
    <Skeleton label="Loading home" className="mx-auto max-w-7xl px-4 pb-10 pt-2">
      <div className="flex items-center justify-between gap-6 border-b border-foreground/15 pb-3">
        <S className="h-3 w-36" /><S className="hidden h-3 w-56 sm:block" /><S className="h-3 w-10" />
      </div>
      <div className="grid gap-10 pb-10 pt-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-16 lg:pt-14">
        <div>
          <div className="space-y-3">
            <S className="h-[clamp(2.6rem,7.4vw,6.6rem)] w-[78%] rounded-2xl" />
            <S className="h-[clamp(2.6rem,7.4vw,6.6rem)] w-[68%] rounded-2xl" />
            <S className="h-[clamp(2.6rem,7.4vw,6.6rem)] w-[60%] rounded-2xl" />
          </div>
          <S className="mt-8 h-4 w-full max-w-xl" />
          <S className="mt-2.5 h-4 w-4/5 max-w-lg" />
        </div>
        <div className="rounded-[1.75rem] bg-surface p-5 sm:p-6">
          <S className="h-3 w-44" />
          <S className="mt-4 h-16 w-full rounded-2xl" />
          <S className="mt-3 h-12 w-full" />
        </div>
      </div>
      <div className="grid-paper overflow-hidden rounded-[2.25rem] bg-panel">
        <div className="grid lg:grid-cols-[1fr_19rem]">
          <div className="px-4 pb-8 pt-10 sm:px-10">
            <S className="h-3 w-52" />
            <CarShape className="mx-auto mt-8 w-[86%] max-w-3xl" />
          </div>
          <div className="hidden space-y-3 p-6 lg:block">
            {Array.from({ length: 5 }, (_, i) => <S key={i} className="h-14 w-full rounded-2xl" />)}
          </div>
        </div>
      </div>
    </Skeleton>
  );
}

/** Mirrors the marketplace: headline, car stage, search bar, trust row, first car rail. */
export function MarketplaceSkeleton() {
  return (
    <Skeleton label="Loading cars" className="mx-auto max-w-7xl px-4 pb-10 pt-4">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1 space-y-3">
          <S className="h-10 w-[78%] rounded-2xl sm:h-14 lg:h-[4.4rem] lg:w-[46%]" />
          <S className="h-10 w-[62%] rounded-2xl sm:h-14 lg:h-[4.4rem] lg:w-[38%]" />
        </div>
        <S className="mt-6 hidden h-12 w-48 lg:block" />
      </div>
      <div className="mt-6 grid h-64 place-items-center rounded-[2.25rem] bg-panel px-6 sm:h-80 lg:h-[440px]">
        <CarShape className="w-[72%] max-w-2xl" />
      </div>
      <S className="mt-4 h-16 w-full rounded-[1.75rem]" />
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-[1.75rem] bg-surface p-4 sm:p-5">
            <S className="h-12 w-12 shrink-0" />
            <div className="flex-1"><S className="h-3.5 w-2/3" /><S className="mt-2 h-3 w-full" /></div>
          </div>
        ))}
      </div>
      <RailSkel />
    </Skeleton>
  );
}

/** Mirrors /used-cars/[city]: breadcrumb, headline + summary, filter pills, car grid. */
export function CitySkeleton() {
  return (
    <Skeleton label="Loading cars in this city" className="mx-auto max-w-7xl px-4 py-8">
      <S className="h-3.5 w-48" />
      <S className="mt-5 h-9 w-72 rounded-xl sm:h-11 sm:w-96" />
      <S className="mt-4 h-4 w-full max-w-3xl" />
      <S className="mt-2 h-4 w-2/3 max-w-2xl" />
      <div className="mt-6 flex gap-2"><S className="h-11 w-52" /><S className="h-11 w-32" /></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <CardSkel key={i} className={i >= 4 ? "hidden sm:block" : undefined} />)}
      </div>
    </Skeleton>
  );
}

/** Mirrors the Buy car page: tabs, title, search box, card grid + quick-look panel. */
export function ListingSkeleton() {
  return (
    <Skeleton label="Loading cars" className="mx-auto max-w-7xl px-4 pb-10 pt-2">
      <div className="flex gap-2"><S className="h-10 w-28" /><S className="h-10 w-28" /><S className="h-10 w-28" /></div>
      <div className="mt-6 flex items-center gap-4"><S className="h-11 w-11" /><S className="h-10 w-64" /></div>
      <S className="mt-6 h-[116px] w-full rounded-[2.2rem]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="rounded-[2rem] bg-surface p-4">
              <S className="h-5 w-1/2" />
              <S className="mt-2 h-3 w-1/4" />
              <S className="mt-4 aspect-[16/9] w-full rounded-[1.6rem]" />
              <div className="mt-3 flex gap-1.5"><S className="h-7 w-16" /><S className="h-7 w-14" /><S className="h-7 w-16" /></div>
              <S className="mt-4 h-7 w-1/3" />
            </div>
          ))}
        </div>
        <div className="hidden rounded-[2rem] bg-surface p-5 lg:block">
          <S className="h-5 w-1/2" />
          <S className="mt-4 aspect-[16/10] w-full rounded-[1.6rem]" />
          <S className="mt-4 h-24 w-full rounded-[1.6rem]" />
          <S className="mt-4 h-24 w-full rounded-[1.6rem]" />
          <S className="mt-4 h-12 w-full" />
        </div>
      </div>
    </Skeleton>
  );
}

/** Mirrors a car page: section tabs, car card with stage, price box + inspection panel. */
export function CarSkeleton() {
  return (
    <Skeleton label="Loading car" className="mx-auto max-w-7xl px-4 pb-10 pt-2">
      <div className="flex gap-2"><S className="h-10 w-24" /><S className="h-10 w-32" /><S className="h-10 w-28" /><S className="h-10 w-24" /></div>
      <div className="mt-5 flex items-center gap-3"><S className="h-11 w-11" /><S className="h-4 w-72" /></div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          <div className="rounded-[2.2rem] bg-surface p-6">
            <S className="h-8 w-2/3" />
            <S className="mt-2 h-3 w-1/4" />
            <div className="mt-5 flex flex-wrap gap-1.5">{Array.from({ length: 7 }, (_, i) => <S key={i} className="h-7 w-20" />)}</div>
            <S className="mt-5 aspect-[4/3] w-full rounded-[1.6rem] sm:aspect-[16/8.5]" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <S key={i} className="h-28 rounded-[1.6rem]" />)}</div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] bg-surface p-5"><S className="h-9 w-1/2" /><div className="mt-4 grid grid-cols-2 gap-2"><S className="h-11" /><S className="h-11" /></div></div>
          <div className="rounded-[2rem] bg-surface p-5"><S className="h-7 w-1/3" /><S className="mt-4 h-40 w-full rounded-[1.6rem]" /><S className="mt-4 h-56 w-full rounded-[1.6rem]" /></div>
        </div>
      </div>
    </Skeleton>
  );
}

/**
 * Picks the skeleton for the page being opened. One loading boundary (e.g. app/used-cars/loading.tsx) covers
 * several routes below it, so the choice is made from the URL rather than from which loading.tsx fired.
 */
export function RouteSkeleton() {
  const pathname = usePathname() ?? "/";
  const { active, href } = useProgress();
  // Prefer the destination of the link just clicked, in case the address bar hasn't switched yet.
  let target = pathname;
  if (active && href) {
    const p = new URL(href).pathname;
    target = BASE_PATH && p.startsWith(BASE_PATH) ? p.slice(BASE_PATH.length) || "/" : p;
  }
  const path = target.replace(/\/+$/, "") || "/";
  if (path === "/") return <HomeSkeleton />;
  if (!ALL_SERVICES_LIVE) return <PageLoader />; // the skeletons below are shaped like pages that aren't open yet
  if (path === "/marketplace") return <MarketplaceSkeleton />;
  if (path === "/used-cars") return <ListingSkeleton />;
  if (/^\/used-cars\/[^/]+\/[^/]+$/.test(path)) return <CarSkeleton />;
  if (/^\/used-cars\/[^/]+$/.test(path)) return <CitySkeleton />;
  return <PageLoader />;
}
