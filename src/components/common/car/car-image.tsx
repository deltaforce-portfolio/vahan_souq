import { cn } from "@/lib/utils/format";
import { CarArt, paintHex } from "./car-art";

/** Listing photo, or an illustrated stand-in (tinted to the car's paint) when there is no photo yet. */
export function CarImage({ url, alt, brand, colour, className }: { url: string | null; alt: string; brand: string; colour?: string | null; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- images come from the media CDN; next/image remote config is environment specific
    return <img src={url} alt={alt} className={cn("h-full w-full object-cover", className)} loading="lazy" decoding="async" />;
  }
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[var(--stage-top)] to-[var(--stage-floor)]", className)} role="img" aria-label={alt}>
      <span className="pointer-events-none absolute inset-x-0 top-3 text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-foreground/20">{brand}</span>
      <CarArt paint={paintHex(colour)} className="w-[86%] translate-y-2" />
    </div>
  );
}
