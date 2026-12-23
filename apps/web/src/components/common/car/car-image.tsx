import { cn } from "@/lib/utils/format";
import { Photo } from "../photo";
import { CarArt, paintHex } from "./car-art";

/** Listing photo, or an illustrated stand-in (tinted to the car's paint) when there is no photo yet. */
export function CarImage({ url, alt, brand, colour, className, sizes = "(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw" }: { url: string | null; alt: string; brand: string; colour?: string | null; className?: string; sizes?: string }) {
  if (url) {
    return <Photo src={url} alt={alt} width={1200} height={800} sizes={sizes} className={cn("h-full w-full object-cover", className)} />;
  }
  return (
    <div className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[var(--stage-top)] to-[var(--stage-floor)]", className)} role="img" aria-label={alt}>
      <span className="pointer-events-none absolute inset-x-0 top-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-foreground/20">{brand}</span>
      <CarArt paint={paintHex(colour)} className="w-[86%] translate-y-2" />
    </div>
  );
}
