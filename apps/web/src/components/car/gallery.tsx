"use client";
import { useState } from "react";
import type { CarDetail } from "@/lib/types";
import { CarImage } from "../common/car/car-image";
import { cn } from "@/lib/utils/format";

export function Gallery({ car }: { car: CarDetail }) {
  const [active, setActive] = useState(0);
  const items = car.gallery;
  const current = items[active];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="aspect-[16/10] bg-slate-900">
        {current?.type === "video" ? (
          <video src={current.url} controls className="h-full w-full object-contain" />
        ) : (
          <CarImage url={current?.url ?? null} alt={`${car.title} photo ${active + 1}`} brand={car.brand.name} colour={car.colour} className="object-contain" />
        )}
      </div>
      {items.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-2">
          {items.map((m, i) => (
            <button key={m.id} onClick={() => setActive(i)} aria-label={`Show ${m.type} ${i + 1}`} aria-current={i === active} className={cn("h-16 w-24 shrink-0 overflow-hidden rounded-md border-2", i === active ? "border-accent" : "border-transparent opacity-70 hover:opacity-100")}>
              {m.type === "video" ? <span className="grid h-full place-items-center bg-slate-800 text-xs text-white">Video</span> : <CarImage url={m.url} alt="" brand={car.brand.name} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
