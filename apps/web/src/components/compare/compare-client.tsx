"use client";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Check, MessageCircle, Minus, Plus, X } from "lucide-react";
import { api } from "@/lib/api/api";
import { absoluteUrl } from "@/lib/config/site";
import { getSpecs, FEATURES, estimateValue, priceVerdict } from "@/lib/data/car-specs";
import { carHref, cn, emi, formatINR, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { useCarSearch } from "@/lib/api/queries";
import { COMPARE_MAX, removeCompare, useCompare } from "@/lib/store/saved";
import type { CarDetail } from "@/lib/types";
import { CarStage, inspectionTotals } from "../common/inspect/kit";

type Row = { label: string; get: (c: CarDetail) => string | number | null; better?: "low" | "high" };

const VERDICT = { great: "Great price", fair: "Fair price", high: "Above estimate" } as const;

export function CompareClient() {
  const ids = useCompare();
  const cards = useCarSearch({ ids: ids.join(",") || "none", pageSize: COMPARE_MAX });
  const slugs = ids.map((id) => cards.data?.items.find((c) => c.id === id)?.slug).filter(Boolean) as string[];
  const details = useQueries({ queries: slugs.map((slug) => ({ queryKey: ["car", slug], queryFn: () => api<CarDetail>(`/public/vehicles/${slug}`), staleTime: 60_000 })) });
  const cars = details.map((d) => d.data).filter(Boolean) as CarDetail[];
  const loading = ids.length > 0 && (cards.isLoading || details.some((d) => d.isLoading));

  const rows: { group: string; rows: Row[] }[] = [
    {
      group: "Price",
      rows: [
        { label: "Asking price", get: (c) => formatPriceShort(c.expectedPrice) },
        { label: "EMI (20% down, 5 yrs)", get: (c) => (c.expectedPrice ? `${formatINR(Math.round(emi(c.expectedPrice * 0.8, 10.5, 60)))}/mo` : "—") },
        {
          label: "Vs. our estimate",
          get: (c) => {
            const s = getSpecs(c);
            if (!s || !c.expectedPrice) return "—";
            const v = priceVerdict(c.expectedPrice, estimateValue(s.newPrice, c.year, c.kmDriven ?? 0, c.ownerCount ?? 1));
            return `${VERDICT[v.verdict]} (${v.diffPct > 0 ? "+" : ""}${v.diffPct}%)`;
          },
        },
      ],
    },
    {
      group: "History",
      rows: [
        { label: "Year", get: (c) => c.year },
        { label: "Kilometres", get: (c) => formatKm(c.kmDriven) },
        { label: "Ownership", get: (c) => ownerLabel(c.ownerCount) },
        { label: "Registration", get: (c) => c.rtoCode ?? "—" },
        { label: "Inspection", get: (c) => (c.inspection ? `${inspectionTotals(c.inspection.sections).okPct}% passed · ${c.inspection.overallRating}/5` : "Not inspected") },
      ],
    },
    {
      group: "Specs (typical for the model)",
      rows: [
        { label: "Fuel / gearbox", get: (c) => `${titleCase(c.fuelType)} · ${titleCase(c.transmission)}` },
        { label: "Engine", get: (c) => getSpecs(c)?.engine ?? "—" },
        { label: "Power", get: (c) => getSpecs(c)?.power ?? "—" },
        { label: "Torque", get: (c) => getSpecs(c)?.torque ?? "—" },
        { label: "Claimed economy", get: (c) => getSpecs(c)?.economy ?? "—" },
        { label: "Seats", get: (c) => getSpecs(c)?.seats ?? "—" },
        { label: "Boot", get: (c) => getSpecs(c)?.boot ?? "—" },
        { label: "Airbags", get: (c) => getSpecs(c)?.airbags ?? "—" },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-2">
      <div className="flex items-center gap-4">
        <Link href="/used-cars" aria-label="Back to cars" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/70 hover:bg-white">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-3xl font-light tracking-tight sm:text-[2.6rem]">Compare cars</h1>
        {cars.length > 1 && (
          <a
            href={`https://wa.me/?text=${encodeURIComponent(["Which one should I pick?", ...cars.map((c) => `• ${c.title}, ${formatPriceShort(c.expectedPrice)}: ${absoluteUrl(carHref(c))}`)].join("\n"))}`}
            target="_blank"
            rel="noopener"
            className="ml-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white/70 px-4 text-sm transition-colors hover:bg-[#25D366] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Ask on WhatsApp</span>
            <span className="sr-only sm:hidden">Share on WhatsApp</span>
          </a>
        )}
      </div>

      {ids.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-white/60 p-10 text-center">
          <p className="text-xl font-light">Nothing to compare yet</p>
          <p className="mt-1 text-sm text-muted">Tap “Compare” on up to {COMPARE_MAX} cars and they’ll line up here.</p>
          <Link href="/used-cars" className="mt-5 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm text-white">Browse cars</Link>
        </div>
      ) : (
        <div className="no-scrollbar relative -mx-4 mt-8 overflow-x-auto px-4">
          <table className="w-full min-w-[540px] md:min-w-[720px] border-separate border-spacing-x-3 text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-[1] bg-background shadow-[12px_0_0_var(--background),-12px_0_0_var(--background)] w-24 md:w-48" />
                {cars.map((c) => (
                  <th key={c.id} className="rounded-t-[2rem] bg-white p-4 text-left align-top font-normal">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={carHref(c)} className="text-lg leading-tight hover:underline">{c.brand.name} {c.model.name} {c.variant?.name}</Link>
                      <button onClick={() => removeCompare(c.id)} aria-label={`Remove ${c.title}`} className="grid h-8 w-8 pointer-coarse:h-11 pointer-coarse:w-11 shrink-0 place-items-center rounded-full bg-background hover:bg-foreground hover:text-white"><X className="h-4 w-4" /></button>
                    </div>
                    <p className="text-xs text-muted">{c.year} · {c.city?.name}</p>
                    <CarStage car={c} className="mt-3 aspect-[16/10]" />
                  </th>
                ))}
                {!loading && cars.length < COMPARE_MAX && (
                  <th className="w-32 md:w-56 rounded-[2rem] border border-dashed border-foreground/15 p-4 align-middle font-normal">
                    <Link href="/used-cars" className="flex flex-col items-center gap-2 text-muted hover:text-foreground">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-white"><Plus className="h-4 w-4" /></span>
                      Add a car
                    </Link>
                  </th>
                )}
              </tr>
            </thead>
            {rows.map((g) => (
              <tbody key={g.group}>
                <tr><th colSpan={cars.length + 2} className="pb-2 pt-6 text-left text-xs font-medium uppercase tracking-wider text-muted">{g.group}</th></tr>
                {g.rows.map((r) => (
                  <tr key={r.label}>
                    <th className="sticky left-0 z-[1] bg-background shadow-[12px_0_0_var(--background),-12px_0_0_var(--background)] py-2.5 pr-3 text-left font-normal text-muted">{r.label}</th>
                    {cars.map((c) => <td key={c.id} className="bg-white px-4 py-2.5">{r.get(c) ?? "—"}</td>)}
                    {cars.length < COMPARE_MAX && <td />}
                  </tr>
                ))}
              </tbody>
            ))}
            <tbody>
              <tr><th colSpan={cars.length + 2} className="pb-2 pt-6 text-left text-xs font-medium uppercase tracking-wider text-muted">Features (typical for the model)</th></tr>
              {FEATURES.map((f) => (
                <tr key={f}>
                  <th className="sticky left-0 z-[1] bg-background shadow-[12px_0_0_var(--background),-12px_0_0_var(--background)] py-2 pr-3 text-left font-normal text-muted">{f}</th>
                  {cars.map((c) => {
                    const has = getSpecs(c)?.features.includes(f);
                    return (
                      <td key={c.id} className="bg-white px-4 py-2">
                        {has ? <Check className="h-4 w-4 text-success" aria-label="Yes" /> : <Minus className="h-4 w-4 text-muted" aria-label="No" />}
                      </td>
                    );
                  })}
                  {cars.length < COMPARE_MAX && <td />}
                </tr>
              ))}
              <tr>
                <td />
                {cars.map((c) => (
                  <td key={c.id} className="rounded-b-[2rem] bg-white p-4">
                    <Link href={carHref(c)} className="flex h-11 items-center justify-between rounded-full bg-foreground pl-4 pr-1 text-sm text-white">
                      View car <span className={cn("grid h-9 w-9 place-items-center rounded-full bg-white text-foreground")}><ArrowUpRight className="h-4 w-4" /></span>
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          {loading && <p className="mt-4 text-sm text-muted">Loading cars…</p>}
          <p className="mt-6 text-xs text-muted">Specs and features are typical figures for each model and trim, not checked on these exact cars. Confirm with the dealer.</p>
        </div>
      )}
    </div>
  );
}
