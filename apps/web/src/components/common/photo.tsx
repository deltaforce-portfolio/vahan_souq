import Image, { type ImageProps } from "next/image";
import type { Ref } from "react";

/**
 * A photo at the size the screen needs: next/image serves files from this site resized and cached.
 * Previews of just-picked photos (data:, blob:) and other hosts are passed through untouched, because the optimiser
 * only accepts hosts listed in next.config.ts. Always give `sizes`, or phones download the desktop file.
 */
export function Photo({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string; ref?: Ref<HTMLImageElement> }) {
  return <Image src={src} alt={alt} unoptimized={!src.startsWith("/")} {...props} />;
}
