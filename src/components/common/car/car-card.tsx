import Link from "next/link";
import { BadgeCheck, Heart, MapPin } from "lucide-react";
import type { CarCard as Car } from "@/lib/types";
import { carHref, cn, emi, formatINR, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { CarImage } from "./car-image";

/** Same defaults as the EMI calculator on the car page: 20% down, 10.5% p.a., 5 years. */
function emiFrom(price: number) {
  return formatINR(Math.round(emi(price * 0.8, 10.5, 60)));
}

export function CarCard({ car, className }: { car: Car; className?: string }) {
  const specs = [formatKm(car.kmDriven), titleCase(car.fuelType), titleCase(car.transmission), car.ownerCount ? ownerLabel(car.ownerCount) : null].filter(Boolean);
  return (
    <Link
      href={carHref(car)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[1.75rem] border border-transparent bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-foreground/10 hover:shadow-[0_16px_36px_-16px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      <div className="relative aspect-[16/11] overflow-hidden bg-background">
        <CarImage url={car.coverUrl} alt={car.title} brand={car.brand.name} colour={car.colour} className="transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {car.isCertified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Certified
            </span>
          )}
          {car.isFeatured && <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow">Featured</span>}
          {car.status === "BOOKED" && <span className="rounded-full bg-foreground/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow">Booked</span>}
        </div>
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-muted shadow-sm" aria-hidden>
          <Heart className="h-4 w-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-muted">{car.year}</p>
        <h3 className="line-clamp-1 font-semibold text-foreground">{car.title}</h3>
        <ul className="mb-4 mt-2 flex flex-wrap gap-1.5">
          {specs.map((s) => (
            <li key={s} className="rounded-md bg-background px-2 py-0.5 text-[11px] font-medium text-muted">{s}</li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-dashed border-border pt-3">
          <div>
            <p className="text-xl font-extrabold text-foreground">{formatPriceShort(car.expectedPrice)}</p>
            {car.emiAvailable && car.expectedPrice ? (
              <p className="text-xs font-medium text-accent">EMI from {emiFrom(car.expectedPrice)}/mo</p>
            ) : car.isNegotiable ? (
              <p className="text-xs font-medium text-muted">Negotiable</p>
            ) : null}
          </div>
          {car.city && (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {car.city.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function CarCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] bg-surface", className)}>
      <div className="aspect-[16/11] animate-pulse bg-background" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/5 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}
