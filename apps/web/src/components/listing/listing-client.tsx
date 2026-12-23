"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, RotateCw, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { OhNoo, SketchButton } from "../common/feedback/oh-noo";
import { useState } from "react";
import { api } from "@/lib/api/api";
import type { ListingFirstPage } from "@/lib/api/server-api";
import { useBodyTypes, useBrands, useCarSearch, useCities, useModels } from "@/lib/api/queries";
import { FUELS, SORTS, TRANSMISSIONS } from "@/lib/config/constants";
import { carHref, cn, emi, formatINR, formatPriceShort, titleCase } from "@/lib/utils/format";
import { parseQuery } from "@/lib/utils/smart-search";
import { toggleSaved, useSaved } from "@/lib/store/saved";
import type { CarCard, CarDetail } from "@/lib/types";
import { CarStage, inspectionTotals, Pill, Ring, TickBar } from "../common/inspect/kit";
import { Dropdown } from "../common/ui";
import { useDialog } from "../common/ui/use-dialog";
import { ListingCard, ListingCardSkeleton } from "./listing-card";
import { SaveSearchButton } from "./save-search";

const YEARS = Array.from({ length: 16 }, (_, i) => 2026 - i);
const EXAMPLES = ["Automatic SUV under 15 lakh", "Hatchback in Coimbatore under 6 lakh", "Certified diesel after 2020", "Electric cars", "7 seater under 40k km"];
const FILTER_KEYS = ["q", "brandIds", "modelId", "citySlug", "bodyTypeId", "minPrice", "maxPrice", "minYear", "maxKm", "fuelTypes", "transmissions", "certified", "featured", "dealerId", "saved"];

const NO_FILTERS = new URLSearchParams();

const lakh = (v: string) => formatPriceShort(Number(v));

/** The live list. Reads its filters from the URL, so it renders in the browser only. */
export function ListingClient({ first }: { first: ListingFirstPage }) {
  return <Listing sp={useSearchParams()} first={first} />;
}

/** The same page without filters, for the server to render into the HTML while the live list loads. */
export function ListingFirstPaint({ first }: { first: ListingFirstPage }) {
  return <Listing sp={NO_FILTERS} first={first} />;
}

function Listing({ sp, first }: { sp: Pick<URLSearchParams, "get" | "toString">; first: ListingFirstPage }) {
  const router = useRouter();
  const pathname = usePathname();
  const [showFilters, setShowFilters] = useState(false);
  const [draft, setDraft] = useState(sp.get("q") ?? "");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const saved = useSaved();
  const sheet = useDialog<HTMLDivElement>(showFilters, () => setShowFilters(false));

  const get = (k: string) => sp.get(k) ?? "";
  const list = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
  const page = Number(sp.get("page") ?? 1);

  /** Every filter lives in the URL so results are shareable and survive refresh. */
  function update(changes: Record<string, string | string[] | null>, replaceAll = false) {
    const next = new URLSearchParams(replaceAll ? "" : sp.toString());
    if (replaceAll && sp.get("sort")) next.set("sort", sp.get("sort")!);
    for (const [k, v] of Object.entries(changes)) {
      const val = Array.isArray(v) ? v.join(",") : v;
      if (val) next.set(k, val);
      else next.delete(k);
    }
    if (!("page" in changes)) next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }
  const toggle = (k: string, value: string) => {
    const cur = list(k);
    update({ [k]: cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value] });
  };

  const brands = useBrands();
  const cities = useCities();
  const bodyTypes = useBodyTypes();
  const selectedBrand = list("brandIds").length === 1 ? list("brandIds")[0] : undefined;
  const models = useModels(selectedBrand);

  const savedOnly = get("saved") === "1";
  const params = {
    ...Object.fromEntries(FILTER_KEYS.filter((k) => k !== "saved").map((k) => [k, get(k) || undefined])),
    ids: savedOnly ? saved.join(",") || "none" : undefined,
    sort: get("sort") || undefined,
    page,
    pageSize: first.cars.pageSize,
  };
  const unfiltered = !sp.toString();
  const results = useCarSearch(params);
  // The server's cars until the live ones arrive. Not React Query's initialData: that reads the clock, which stops prerendering.
  const found = results.data ?? (unfiltered ? first.cars : undefined);
  const allCount = useCarSearch({ pageSize: 1 }).data?.total ?? first.cars.total;
  const certCount = useCarSearch({ certified: "true", pageSize: 1 }).data?.total ?? first.certified;
  const featCount = useCarSearch({ featured: "true", pageSize: 1 }).data?.total ?? first.featured;
  const totalPages = found ? Math.max(1, Math.ceil(found.total / first.cars.pageSize)) : 1;
  const items = found?.items ?? [];
  const preview = items.find((c) => c.id === previewId) ?? items[0];

  function ask(text: string) {
    setDraft(text);
    if (!brands.data || !cities.data || !bodyTypes.data) return update({ q: text || null }, true);
    update(parseQuery(text, { brands: brands.data, cities: cities.data, bodyTypes: bodyTypes.data }), true);
  }

  /* chips for what's applied, each removable */
  const nameOf = <T extends { id: string; name: string }>(xs: T[] | undefined, id: string) => xs?.find((x) => x.id === id)?.name ?? "…";
  const applied: { key: string; label: string; clear: Record<string, null | string> }[] = [];
  if (get("q")) applied.push({ key: "q", label: `“${get("q")}”`, clear: { q: null } });
  list("brandIds").forEach((id) => applied.push({ key: `b${id}`, label: nameOf(brands.data, id), clear: { brandIds: list("brandIds").filter((x) => x !== id).join(",") || null, modelId: null } }));
  if (get("modelId")) applied.push({ key: "m", label: nameOf(models.data, get("modelId")), clear: { modelId: null } });
  if (get("bodyTypeId")) applied.push({ key: "bt", label: nameOf(bodyTypes.data, get("bodyTypeId")), clear: { bodyTypeId: null } });
  if (get("citySlug")) applied.push({ key: "c", label: cities.data?.find((c) => c.slug === get("citySlug"))?.name ?? get("citySlug"), clear: { citySlug: null } });
  if (get("minPrice") || get("maxPrice"))
    applied.push({
      key: "p",
      label: get("minPrice") && get("maxPrice") ? `${lakh(get("minPrice"))} – ${lakh(get("maxPrice"))}` : get("maxPrice") ? `Under ${lakh(get("maxPrice"))}` : `Above ${lakh(get("minPrice"))}`,
      clear: { minPrice: null, maxPrice: null },
    });
  if (get("minYear")) applied.push({ key: "y", label: `${get("minYear")} or newer`, clear: { minYear: null } });
  if (get("maxKm")) applied.push({ key: "km", label: `Under ${Number(get("maxKm")).toLocaleString("en-IN")} km`, clear: { maxKm: null } });
  list("fuelTypes").forEach((f) => applied.push({ key: `f${f}`, label: titleCase(f), clear: { fuelTypes: list("fuelTypes").filter((x) => x !== f).join(",") || null } }));
  if (get("transmissions")) {
    const t = list("transmissions");
    const isAuto = ["AUTOMATIC", "AMT", "CVT", "DCT"].every((x) => t.includes(x)) && !t.includes("MANUAL");
    applied.push({ key: "t", label: isAuto ? "Automatic" : t.map((x) => (x.length <= 3 ? x : titleCase(x))).join(" / "), clear: { transmissions: null } });
  }
  if (get("dealerId")) applied.push({ key: "d", label: items[0]?.dealer.businessName ?? "One dealer", clear: { dealerId: null } });

  const segments = [
    { id: "all", label: "All cars", n: allCount, on: !get("certified") && !get("featured") && !savedOnly, set: { certified: null, featured: null, saved: null } },
    { id: "certified", label: "Inspected", n: certCount, on: get("certified") === "true" && !savedOnly, set: { certified: "true", featured: null, saved: null } },
    { id: "featured", label: "Featured", n: featCount, on: get("featured") === "true" && !savedOnly, set: { featured: "true", certified: null, saved: null } },
    { id: "saved", label: "Shortlist", n: saved.length, on: savedOnly, set: { saved: "1", certified: null, featured: null } },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-2">
      {/* segment pills + sort */}
      <div className="flex items-center justify-between gap-3">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Show">
          {segments.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.on}
              onClick={() => update(s.set)}
              className={cn("inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-1.5 text-[13px] transition-colors", s.on ? "bg-white font-medium shadow-sm" : "border border-foreground/15 hover:border-foreground/40")}
            >
              {s.label}
              <span className={cn("grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-xs", s.on ? "bg-foreground text-white" : "bg-white/70")}>{s.n ?? "·"}</span>
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 md:block">
          <Dropdown
            label="Sort"
            variant="ghost"
            className="h-10 w-auto bg-white/70 text-[13px] font-medium hover:bg-white"
            icon={<span className="font-normal" aria-hidden>Sort</span>}
            value={get("sort") || "newest"}
            onChange={(v) => update({ sort: v === "newest" ? null : v })}
            options={SORTS.map((s) => ({ value: s.value, label: s.label }))}
          />
        </div>
      </div>

      {/* title */}
      <div className="mt-6 flex items-center gap-4">
        <Link href="/marketplace" aria-label="Back to marketplace" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/70 hover:bg-white">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-3xl font-light tracking-tight sm:text-[2.6rem]">Find your car</h1>
        <p className="ml-auto text-sm text-muted max-sm:sr-only" role="status">
          {found ? `${found.total} match${found.total === 1 ? "" : "es"}` : "Searching…"}
        </p>
      </div>

      {/* describe-it composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft.trim());
        }}
        className="mt-6 rounded-[2.2rem] bg-white/45 p-2.5"
      >
        <div className="flex items-center gap-3 rounded-[1.8rem] bg-white p-3 pl-5">
          <Sparkles className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Describe the car you want"
            placeholder="Describe the car you want, e.g. automatic SUV under 15 lakh in Chennai"
            className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted sm:text-lg"
          />
          {draft && (
            <button type="button" onClick={() => ask("")} aria-label="Clear search" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-background">
              <X className="h-4 w-4" />
            </button>
          )}
          <button type="submit" aria-label="Search" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground text-white transition-transform hover:scale-105">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-2 px-1.5 pt-2.5">
          <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
            {applied.length > 0
              ? applied.map((a) => (
                  <button key={a.key} type="button" onClick={() => update(a.clear)} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-foreground pl-3.5 pr-2.5 text-[13px] text-white" aria-label={`Remove filter ${a.label}`}>
                    {a.label} <X className="h-3.5 w-3.5 text-white/70" aria-hidden />
                  </button>
                ))
              : EXAMPLES.map((ex) => (
                  <button key={ex} type="button" onClick={() => ask(ex)} className="h-9 pointer-coarse:h-11 shrink-0 whitespace-nowrap rounded-full bg-white px-3.5 text-[13px] text-foreground/80 hover:bg-foreground hover:text-white">
                    {ex}
                  </button>
                ))}
          </div>
          {applied.length > 0 && !savedOnly && (
            <SaveSearchButton label={applied.map((a) => a.label).join(" · ")} query={sp.toString()} />
          )}
          <Pill onClick={() => setShowFilters(true)} aria-haspopup="dialog" className="shrink-0 border-transparent bg-white">
            <SlidersHorizontal className="h-4 w-4" aria-hidden /> <span className="max-sm:sr-only">All filters</span>
          </Pill>
        </div>
      </form>

      {/* results + preview */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="results-title" className="min-w-0">
          <h2 id="results-title" className="sr-only">Results</h2>
          {results.isError && (
            <OhNoo compact headingLevel={2} message="We couldn’t load the cars just now. Give it another go.">
              <SketchButton tone="primary" onClick={() => results.refetch()} disabled={results.isFetching}>
                <RotateCw className={cn("h-4 w-4", results.isFetching && "animate-spin")} aria-hidden /> Reload
              </SketchButton>
            </OhNoo>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {!found && results.isLoading && Array.from({ length: 4 }, (_, i) => <ListingCardSkeleton key={i} />)}
            {items.map((c, i) => <ListingCard key={c.id} car={c} priority={i < 2} still={unfiltered} selected={c.id === preview?.id} onPreview={() => setPreviewId(c.id)} />)}
          </div>
          {found && items.length === 0 && (
            <div className="rounded-[2rem] bg-white/60 p-10 text-center">
              <p className="text-xl font-light">{savedOnly ? "Your shortlist is empty" : "No cars match that yet"}</p>
              <p className="mt-1 text-sm text-muted">{savedOnly ? "Tap the heart on any car to keep it here." : "Try a bigger budget or remove a filter."}</p>
              <button onClick={() => { setDraft(""); router.replace(pathname); }} className="mt-4 inline-flex h-10 items-center rounded-full bg-foreground px-5 text-sm text-white">Show all cars</button>
            </div>
          )}
          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
              <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label="Previous page" className="grid h-10 w-10 place-items-center rounded-full bg-white disabled:opacity-40"><ArrowLeft className="h-4 w-4" /></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => update({ page: String(n) })} aria-current={n === page ? "page" : undefined} className={cn("h-10 min-w-10 rounded-full px-3 text-sm", n === page ? "bg-foreground text-white" : "bg-white/60 hover:bg-white")}>{n}</button>
              ))}
              <button disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })} aria-label="Next page" className="grid h-10 w-10 place-items-center rounded-full bg-white disabled:opacity-40"><ArrowRight className="h-4 w-4" /></button>
            </nav>
          )}
        </section>

        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start" aria-label="Quick look">
          {preview ? <QuickLook car={preview} still={unfiltered && !previewId} /> : <div className="h-[560px] animate-pulse rounded-[2rem] bg-white/50" />}
        </aside>
      </div>

      {/* all filters sheet */}
      {showFilters && (
        <div ref={sheet} tabIndex={-1} className="no-focus-ring fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="All filters">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFilters(false)} />
          <div className="relative ml-auto flex h-full w-[400px] max-w-full flex-col bg-background">
            <div className="flex items-center justify-between p-5">
              <h2 className="text-2xl font-light">All filters</h2>
              <button onClick={() => setShowFilters(false)} aria-label="Close filters" className="grid h-10 w-10 place-items-center rounded-full bg-white"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pb-5">
              <Group title="Sort">
                <PillSelect label="Sort" value={get("sort") || "newest"} onChange={(v) => update({ sort: v === "newest" ? null : v })} options={SORTS.map((s) => [s.value, s.label])} />
              </Group>
              <Group title="Brand">
                <PillSelect label="Brand" value={selectedBrand ?? ""} onChange={(v) => update({ brandIds: v || null, modelId: null })} options={[["", "All brands"], ...(brands.data?.map((b) => [b.id, b.name] as [string, string]) ?? [])]} />
                {selectedBrand && (
                  <PillSelect label="Model" value={get("modelId")} onChange={(v) => update({ modelId: v || null })} options={[["", "All models"], ...(models.data?.map((m) => [m.id, m.name] as [string, string]) ?? [])]} />
                )}
              </Group>
              <Group title="City">
                <div className="flex flex-wrap gap-1.5">
                  {cities.data?.map((c) => (
                    <Pill key={c.id} active={get("citySlug") === c.slug} onClick={() => update({ citySlug: get("citySlug") === c.slug ? null : c.slug })}>{c.name}</Pill>
                  ))}
                </div>
              </Group>
              <Group title="Body type">
                <div className="flex flex-wrap gap-1.5">
                  {bodyTypes.data?.map((b) => (
                    <Pill key={b.id} active={get("bodyTypeId") === b.id} onClick={() => update({ bodyTypeId: get("bodyTypeId") === b.id ? null : b.id })}>{b.name}</Pill>
                  ))}
                </div>
              </Group>
              <Group title="Budget (₹)">
                <div className="grid grid-cols-2 gap-2">
                  <input key={`min${get("minPrice")}`} type="number" inputMode="numeric" aria-label="Minimum price" placeholder="Min" defaultValue={get("minPrice")} onBlur={(e) => e.target.value !== get("minPrice") && update({ minPrice: e.target.value })} className="h-10 w-full min-w-0 rounded-full bg-background px-4 text-sm pointer-coarse:h-11 outline-none focus:ring-1 focus:ring-foreground" />
                  <input key={`max${get("maxPrice")}`} type="number" inputMode="numeric" aria-label="Maximum price" placeholder="Max" defaultValue={get("maxPrice")} onBlur={(e) => e.target.value !== get("maxPrice") && update({ maxPrice: e.target.value })} className="h-10 w-full min-w-0 rounded-full bg-background px-4 text-sm pointer-coarse:h-11 outline-none focus:ring-1 focus:ring-foreground" />
                </div>
              </Group>
              <Group title="Year and distance">
                <div className="grid grid-cols-2 gap-2">
                  <PillSelect label="Year from" value={get("minYear")} onChange={(v) => update({ minYear: v || null })} options={[["", "Any year"], ...YEARS.map((y) => [String(y), `${y} or newer`] as [string, string])]} />
                  <PillSelect label="Max km" value={get("maxKm")} onChange={(v) => update({ maxKm: v || null })} options={[["", "Any km"], ...[20000, 40000, 60000, 80000, 100000].map((k) => [String(k), `Under ${k / 1000}k km`] as [string, string])]} />
                </div>
              </Group>
              <Group title="Fuel">
                <div className="flex flex-wrap gap-1.5">
                  {FUELS.map((f) => <Pill key={f} active={list("fuelTypes").includes(f)} aria-pressed={list("fuelTypes").includes(f)} onClick={() => toggle("fuelTypes", f)}>{titleCase(f)}</Pill>)}
                </div>
              </Group>
              <Group title="Transmission">
                <div className="flex flex-wrap gap-1.5">
                  {TRANSMISSIONS.map((t) => <Pill key={t} active={list("transmissions").includes(t)} aria-pressed={list("transmissions").includes(t)} onClick={() => toggle("transmissions", t)}>{t.length <= 3 ? t : titleCase(t)}</Pill>)}
                </div>
              </Group>
            </div>
            <div className="flex gap-2 border-t border-foreground/5 p-4">
              <button onClick={() => { setDraft(""); router.replace(pathname); }} className="h-12 flex-1 rounded-full border border-foreground/15 text-sm">Clear all</button>
              <button onClick={() => setShowFilters(false)} className="h-12 flex-[2] rounded-full bg-foreground text-sm font-medium text-white">
                Show {found?.total ?? ""} cars
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-[1.6rem] bg-white p-4">
      <legend className="float-left mb-2 w-full text-[13px] text-muted">{title}</legend>
      {/* clear the floated legend, or wrapping pills sit beside it and run off the panel */}
      <div className="clear-both space-y-2">{children}</div>
    </fieldset>
  );
}

function PillSelect({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: [string, string][]; label: string }) {
  return <Dropdown label={label} value={value} onChange={onChange} options={options.map(([v, l]) => ({ value: v, label: l }))} />;
}

/** Right-hand preview of the hovered car, in the same style as the car page's inspection panel. */
function QuickLook({ car, still }: { car: CarCard; still?: boolean }) {
  const detail = useQuery({ queryKey: ["car", car.slug], queryFn: () => api<CarDetail>(`/public/vehicles/${car.slug}`), staleTime: 60_000 });
  const [spot, setSpot] = useState<string | null>(null);
  const saved = useSaved().includes(car.id);
  const ins = detail.data?.inspection;
  const t = ins ? inspectionTotals(ins.sections) : null;
  const price = car.expectedPrice;
  const monthly = price ? Math.round(emi(price * 0.8, 10.5, 60)) : null;

  return (
    <div className="rounded-[2rem] bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted">Quick look</p>
          <p className="truncate text-xl tracking-tight">
            {car.model.name} {car.variant?.name}
          </p>
          <p className="text-xs text-muted">{car.year} · {car.dealer.businessName}</p>
        </div>
        <button onClick={() => toggleSaved(car.id)} aria-label={saved ? "Remove from shortlist" : "Save to shortlist"} aria-pressed={saved} className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", saved ? "bg-accent text-white" : "bg-background hover:bg-foreground hover:text-white")}>
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        </button>
      </div>

      <CarStage car={car} sections={ins?.sections} active={spot} onActive={setSpot} still={still} className="mt-4 aspect-[16/10]" />

      <div className="mt-4 rounded-[1.6rem] bg-background/60 p-4">
        <div className="flex items-center justify-between">
          <p className="text-[15px]">Condition</p>
          {ins ? <span className="text-xs text-muted">#{ins.code.replace("VS-INS-", "")} · {t!.checked} checks</span> : <span className="text-xs text-muted">Not inspected</span>}
        </div>
        {t ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([["Passed", t.okPct, "ok"], ["Watch", t.attentionPct, "attention"], ["Issues", t.failPct, "issue"]] as const).map(([l, p, tone]) => (
              <div key={l}>
                <p className="text-sm">{p}%</p>
                <p className="mb-2 text-xs text-muted">{l}</p>
                <TickBar pct={p} tone={tone} />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted">{detail.isLoading ? "Loading…" : "No Vahan Souq inspection yet. You can request one from the car page."}</p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-[1.6rem] bg-background/60 p-4">
        <div>
          <p className="text-xs text-muted">Asking price</p>
          <p className="text-2xl font-light tracking-tight">{formatPriceShort(price)}</p>
          <p className="mt-1 text-xs text-muted">20% down · 10.5% · 5 yrs</p>
        </div>
        {monthly && (
          <Ring pct={((monthly * 60 - (price ?? 0) * 0.8) / (monthly * 60 + (price ?? 0) * 0.2)) * 100} size={104}>
            <div>
              <p className="text-sm leading-none">{formatINR(monthly)}</p>
              <p className="mt-0.5 text-[11px] text-muted">per month</p>
            </div>
          </Ring>
        )}
      </div>

      <Link href={carHref(car)} className="mt-4 flex h-12 items-center justify-between rounded-full bg-foreground pl-5 pr-1.5 text-sm font-medium text-white">
        Open purchase file
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-foreground"><ArrowUpRight className="h-4 w-4" /></span>
      </Link>
    </div>
  );
}
