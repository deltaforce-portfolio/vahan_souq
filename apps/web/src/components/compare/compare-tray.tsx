"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, GitCompareArrows, X } from "lucide-react";
import { clearCompare, COMPARE_MAX, useCompare } from "@/lib/store/saved";
import { cn } from "@/lib/utils/format";

function Tray() {
  const ids = useCompare();
  const pathname = usePathname();
  if (!ids.length || pathname === "/compare") return null;
  const onCarPage = /^\/used-cars\/[^/]+\/[^/]+/.test(pathname);
  return (
    <div
      className={cn(
        "theme-island fixed right-3 z-40 flex items-center gap-1 rounded-full bg-foreground p-1.5 pl-4 text-sm text-white shadow-[0_12px_30px_rgba(0,0,0,0.3)] md:bottom-6 md:right-6",
        "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]",
        onCarPage && "max-lg:hidden",
      )}
      role="region"
      aria-label="Compare"
    >
      <GitCompareArrows className="h-4 w-4 text-white/70" aria-hidden />
      <span className="mx-1">
        {ids.length}/{COMPARE_MAX} to compare
      </span>
      <Link href="/compare" className="inline-flex h-9 pointer-coarse:h-11 items-center gap-1 rounded-full bg-white pl-3 pr-2 font-medium text-foreground">
        Compare <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
      <button onClick={clearCompare} aria-label="Clear comparison" className="grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 place-items-center rounded-full text-white/70 hover:text-white">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Floating "compare" pill shown while the buyer has cars picked for comparison. */
export function CompareTray() {
  return (
    <Suspense fallback={null}>
      <Tray />
    </Suspense>
  );
}
