import type { Metadata } from "next";
import { PHOTO_CREDITS } from "@/lib/config/photo-credits";
import { asset } from "@/lib/utils/asset";

export const metadata: Metadata = { title: "Photo credits", description: "Attribution for the car photos used on Vahan Souq.", robots: { index: false, follow: true } };

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-medium tracking-[-0.03em] sm:text-5xl">Photo credits</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        The car photos in this demo come from Wikimedia Commons and are used under the licences below. The home page shows versions that have been
        cropped, resized and had their backgrounds removed. Modified versions of CC BY-SA photos are shared under the same licence. Photos are of the
        model in general, not of the specific car listed.
      </p>
      <ul className="mt-8 divide-y divide-border overflow-hidden rounded-[1.75rem] bg-surface">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.key} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- static demo photo */}
              <img src={asset(`/cars/${c.key}.jpg`)} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0">
                <p className="font-medium">{c.car}</p>
                <a href={c.source} className="block truncate text-xs text-muted underline-offset-2 hover:underline" target="_blank" rel="noopener noreferrer">
                  {c.file}
                </a>
              </div>
            </div>
            <p className="shrink-0 text-sm sm:text-right">
              {c.artist}
              <span className="text-muted"> · </span>
              {c.licenseUrl ? (
                <a href={c.licenseUrl} className="text-muted underline underline-offset-2 hover:text-foreground" target="_blank" rel="noopener noreferrer">{c.license}</a>
              ) : (
                <span className="text-muted">{c.license}</span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
