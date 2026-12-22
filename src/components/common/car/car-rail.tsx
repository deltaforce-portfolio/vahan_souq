"use client";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useCarSearch } from "@/lib/api/queries";
import { CarCard, CarCardSkeleton } from "./car-card";
import { Alert } from "../ui";
import { cn } from "@/lib/utils/format";

const ITEM = "w-[78%] shrink-0 snap-start sm:w-[calc((100%-0.75rem)/2)] lg:w-[calc((100%-2.25rem)/4)]";
/** Full-width variant (landing page): five cards on wide screens, and the rail bleeds to the screen edge. */
const ITEM_WIDE = "w-[78%] shrink-0 snap-start sm:w-[calc((100%-0.75rem)/2)] lg:w-[calc((100%-2.25rem)/4)] 2xl:w-[calc((100%-3rem)/5)]";

export function CarRail({ title, subtitle, params, href, wide }: { title: string; subtitle?: string; params: Record<string, string | number | boolean>; href: string; wide?: boolean }) {
  const item = wide ? ITEM_WIDE : ITEM;
  const q = useCarSearch({ pageSize: 12, ...params });
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.9, behavior: "smooth" });

  if (q.data && q.data.items.length === 0) return null;

  return (
    <section className={cn("cv-auto", wide ? "px-4 pt-16 sm:px-6 sm:pt-20 lg:px-10 2xl:px-16" : "mx-auto max-w-7xl px-4 py-10 sm:py-12")}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link href={href} className="mr-1 inline-flex h-10 items-center gap-2 rounded-full bg-surface pl-4 pr-1 text-sm font-medium transition-shadow hover:shadow-md">
            View all <span className="grid h-8 w-8 place-items-center rounded-full bg-foreground text-white"><ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></span>
          </Link>
          <button onClick={() => scroll(-1)} className="hidden h-10 w-10 place-items-center rounded-full bg-surface text-foreground transition-colors hover:bg-foreground hover:text-white sm:grid" aria-label={`Scroll ${title} left`}>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => scroll(1)} className="hidden h-10 w-10 place-items-center rounded-full bg-surface text-foreground transition-colors hover:bg-foreground hover:text-white sm:grid" aria-label={`Scroll ${title} right`}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      {q.isError ? (
        <Alert>Could not load cars. Please try again.</Alert>
      ) : (
        <div
          ref={scroller}
          className={cn(
            "no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2",
            wide && "sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-10 lg:scroll-px-10 lg:px-10 2xl:-mx-16 2xl:scroll-px-16 2xl:px-16",
          )}
        >
          {q.isLoading ? Array.from({ length: 4 }, (_, i) => <CarCardSkeleton key={i} className={item} />) : q.data?.items.map((c) => <CarCard key={c.id} car={c} className={item} />)}
        </div>
      )}
    </section>
  );
}
