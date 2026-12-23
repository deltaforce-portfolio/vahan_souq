"use client";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, GitCompareArrows, Heart } from "lucide-react";
import type { CarCard } from "@/lib/types";
import { carHref, cn, emi, formatINR, formatKm, formatPriceShort, titleCase } from "@/lib/utils/format";
import { toggleCompare, toggleSaved, useCompare, useSaved } from "@/lib/store/saved";
import { CarStage, Chip } from "../common/inspect/kit";

/** Card for the Buy car page: car on a grey studio stage, like a page from an inspection file. */
export function ListingCard({ car, selected, onPreview, priority, still }: { car: CarCard; selected?: boolean; onPreview?: () => void; priority?: boolean; still?: boolean }) {
  const saved = useSaved().includes(car.id);
  const comparing = useCompare().includes(car.id);
  const href = carHref(car);
  return (
    <article
      onMouseEnter={onPreview}
      onFocusCapture={onPreview}
      className={cn(
        "group relative flex min-w-0 flex-col rounded-[2rem] bg-white p-4 transition-shadow duration-200",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.45)]", selected && "lg:shadow-[0_0_0_2px_var(--foreground),0_24px_50px_-30px_rgba(0,0,0,0.45)]",
      )}
    >
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="truncate text-lg leading-tight">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-[2rem] focus-visible:outline-none">
              {car.brand.name.replace("Maruti Suzuki", "Maruti")} {car.model.name} {car.variant?.name}
            </Link>
          </h3>
          <p className="text-xs text-muted">{car.year}{car.city ? ` · ${car.city.name}` : ""}</p>
        </div>
        <button
          type="button"
          onClick={() => toggleSaved(car.id)}
          aria-label={saved ? `Remove ${car.title} from shortlist` : `Save ${car.title} to shortlist`}
          aria-pressed={saved}
          className={cn("relative z-10 grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 place-items-center rounded-full transition-colors", saved ? "bg-accent text-white" : "bg-background text-foreground hover:bg-foreground hover:text-white")}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        </button>
      </div>

      <div className="relative mt-3">
        <CarStage car={car} priority={priority} still={still} sizes="(min-width: 1280px) 380px, (min-width: 640px) 45vw, 90vw" className="aspect-[16/9]" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {car.isCertified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold">
              <BadgeCheck className="h-3 w-3" aria-hidden /> Inspected
            </span>
          )}
          {car.status === "BOOKED" && <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-semibold text-white">Booked</span>}
          {car.isFeatured && car.status !== "BOOKED" && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">Featured</span>}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap items-center gap-1.5">
        <li><Chip>{formatKm(car.kmDriven)}</Chip></li>
        <li><Chip>{titleCase(car.fuelType)}</Chip></li>
        <li><Chip>{car.transmission.length <= 3 ? car.transmission : titleCase(car.transmission)}</Chip></li>
        <li className="ml-auto">
          <button
            type="button"
            onClick={() => toggleCompare(car.id)}
            aria-pressed={comparing}
            className={cn("relative z-10 inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-xs pointer-coarse:h-11 pointer-coarse:px-3.5 transition-colors", comparing ? "bg-foreground text-white" : "bg-background hover:bg-foreground hover:text-white")}
          >
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden /> {comparing ? "Comparing" : "Compare"}
          </button>
        </li>
      </ul>

      <div className="mt-3 flex items-end justify-between gap-2 px-1">
        <div>
          <p className="text-2xl font-light tracking-tight">{formatPriceShort(car.expectedPrice)}</p>
          {car.expectedPrice && car.emiAvailable && (
            <p className="text-xs text-muted">EMI {formatINR(Math.round(emi(car.expectedPrice * 0.8, 10.5, 60)))}/mo</p>
          )}
        </div>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground text-white transition-transform group-hover:rotate-45" aria-hidden>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="rounded-[2rem] bg-white p-4">
      <div className="h-5 w-1/2 animate-pulse rounded-full bg-background" />
      <div className="mt-3 aspect-[16/9] animate-pulse rounded-[1.6rem] bg-background" />
      <div className="mt-3 h-7 w-2/3 animate-pulse rounded-full bg-background" />
      <div className="mt-3 h-8 w-1/3 animate-pulse rounded-full bg-background" />
    </div>
  );
}
