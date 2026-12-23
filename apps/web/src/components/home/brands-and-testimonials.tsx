"use client";
import Link from "next/link";
import { Star } from "lucide-react";
import { useBrands, useTestimonials } from "@/lib/api/queries";

export function BrandGrid() {
  const brands = useBrands();
  if (!brands.data?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="mb-5 text-2xl font-bold">Browse by brand</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {brands.data.map((b) => (
          <Link key={b.id} href={`/used-cars?brandIds=${b.id}`} className="rounded-xl border border-border bg-surface px-4 py-5 text-center text-sm font-semibold transition-colors hover:border-brand hover:text-brand">
            {b.name}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Testimonials() {
  const t = useTestimonials();
  if (!t.data?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="mb-5 text-2xl font-bold">What buyers say</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {t.data.map((x) => (
          <figure key={x.id} className="rounded-xl border border-border bg-surface p-5">
            <div className="flex gap-0.5 text-accent" role="img" aria-label={`${x.rating} out of 5`}>
              {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-4 w-4 ${i < x.rating ? "fill-current" : "opacity-30"}`} aria-hidden />)}
            </div>
            <blockquote className="mt-3 text-sm text-foreground">“{x.body}”</blockquote>
            <figcaption className="mt-3 text-xs text-muted">{x.authorName}{x.authorCity ? ` · ${x.authorCity}` : ""}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
