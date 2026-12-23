"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, MapPin, Plus, Search, Star, Zap } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCarSearch, useCities, useTestimonials } from "@/lib/api/queries";
import { BUDGETS } from "@/lib/config/constants";
import { qs } from "@/lib/api/api";
import type { CarCard } from "@/lib/types";
import { carHref, cn, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";
import { CarArt, paintHex } from "../common/car/car-art";
import { Photo } from "../common/photo";
import { Dropdown } from "../common/ui";

const R = 36; // stage corner radius (px)
const AVATAR_TONES = ["bg-amber-300", "bg-sky-300", "bg-rose-300", "bg-emerald-300"];

export function Hero() {
  const featured = useCarSearch({ featured: true, pageSize: 6 });
  const cars = featured.data?.items ?? [];
  // Open on a light-coloured car (reads best on the grey stage), then cycle through the rest.
  const firstLight = Math.max(0, cars.findIndex((c) => paintHex(c.colour) === "#f2f2f0"));
  const [step, setStep] = useState(0);
  const index = cars.length ? (firstLight + step) % cars.length : 0;
  const setIndex = (i: number) => setStep((i - firstLight + cars.length) % Math.max(1, cars.length));
  const car = cars.length ? cars[index] : undefined;
  const next = cars.length > 1 ? cars[(index + 1) % cars.length] : undefined;
  const advance = () => setStep((s) => s + 1);

  return (
    <section className="mx-auto flex max-w-7xl flex-col px-4 pt-4 lg:min-h-[calc(100svh-5rem)] lg:pb-6">
      {/* ── desktop: notched stage ── */}
      <div className="relative hidden min-h-[600px] flex-1 lg:block">
        <Headline className="absolute left-0 top-2 z-20" />
        <Reviews className="absolute right-2 top-10 z-20" />

        {/* stage shapes */}
        <div className="absolute inset-x-0 bottom-0 top-[230px] rounded-[2.25rem] bg-panel" />
        <div className="absolute right-0 top-[160px] h-[110px] w-[27%] rounded-t-[2.25rem] bg-panel" />
        <div className="absolute right-[27%] h-9 w-9" style={{ top: 230 - R, background: `radial-gradient(circle at 0 0, transparent ${R}px, var(--panel) ${R + 0.5}px)` }} />
        <div className="absolute bottom-0 left-0 z-10 h-[260px] w-[310px] rounded-tr-[2.25rem] bg-background" />
        <div className="absolute left-0 h-9 w-9" style={{ bottom: 260, background: `radial-gradient(circle at 100% 0, var(--panel) ${R}px, var(--background) ${R + 0.5}px)` }} />
        <div className="absolute bottom-0 left-[310px] h-9 w-9" style={{ background: `radial-gradient(circle at 100% 0, var(--panel) ${R}px, var(--background) ${R + 0.5}px)` }} />

        {/* soft spotlight behind the car */}
        <div className="hero-glow pointer-events-none absolute inset-x-[8%] bottom-0 top-[230px]" aria-hidden />

        {/* watermark + car — centred in the stage so it scales with the viewport */}
        <Link href={car ? carHref(car) : "/used-cars"} className="absolute bottom-[34px] left-[24%] right-[24%] top-[250px] z-10 block" aria-label={car ? `View ${car.title}` : "Browse cars"}>
          <p className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[85%] select-none whitespace-nowrap text-center text-[clamp(9rem,12vw,13rem)] font-black uppercase leading-none tracking-tighter hero-watermark" aria-hidden>
            {car?.model.name ?? "Vahan"}
          </p>
          <div key={car?.id ?? "idle"} className="animate-car-in relative flex h-full items-center justify-center">
            <CarVisual car={car} priority sizes="(min-width: 1024px) 660px, 1px" className="max-h-full max-w-full object-contain drop-shadow-[0_32px_26px_rgba(0,0,0,0.28)]" />
          </div>
        </Link>

        {/* model card (bottom-left cut-out) */}
        <div className="absolute bottom-0 left-0 z-20 h-[260px] w-[290px] pr-6 pt-9">
          <InfoBlock car={car} loading={featured.isLoading} />
        </div>
        <Link
          href={car ? carHref(car) : "/used-cars"}
          className="absolute bottom-[34px] left-[282px] z-30 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-[0_12px_24px_-8px_rgba(214,64,47,0.7)] transition-transform hover:scale-110"
          aria-label={car ? `Open ${car.title}` : "Browse cars"}
        >
          <ArrowUpRight className="h-5 w-5" />
        </Link>

        {/* next-car stack (bottom-right) */}
        <div className="absolute bottom-5 right-5 z-20 w-[270px]">
          <div className="mx-4 h-12 rounded-t-[1.6rem] bg-white/35" aria-hidden />
          <NextCard car={next} onClick={advance} />
          <div className="mx-4 h-10 rounded-b-[1.6rem] bg-white/35" aria-hidden />
          {cars.length > 1 && <Dots count={cars.length} active={index} onPick={setIndex} vertical className="absolute -right-[23px] top-1/2 -translate-y-1/2" />}
        </div>
      </div>

      {/* ── mobile / tablet ── */}
      <div className="lg:hidden">
        <Headline />
        <div className="relative mt-6 overflow-hidden rounded-[2rem] bg-panel px-4 pb-6 pt-10">
          <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />
          <p className="pointer-events-none absolute inset-x-0 top-4 select-none text-center text-7xl font-black uppercase leading-none tracking-tighter hero-watermark" aria-hidden>
            {car?.model.name ?? "Vahan"}
          </p>
          <Link href={car ? carHref(car) : "/used-cars"} className="relative block" aria-label={car ? `View ${car.title}` : "Browse cars"}>
            <div key={car?.id ?? "idle"} className="animate-car-in flex h-56 items-end justify-center sm:h-72">
              <CarVisual car={car} priority sizes="(min-width: 1024px) 1px, 90vw" className="max-h-full max-w-full object-contain drop-shadow-[0_20px_18px_rgba(0,0,0,0.2)]" />
            </div>
          </Link>
          {cars.length > 1 && <Dots count={cars.length} active={index} onPick={setIndex} className="mt-4 justify-center pointer-coarse:-mb-4 pointer-coarse:mt-1" />}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="relative rounded-[2rem] bg-surface p-6">
            <InfoBlock car={car} loading={featured.isLoading} />
            <Link href={car ? carHref(car) : "/used-cars"} className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-accent text-white" aria-label={car ? `Open ${car.title}` : "Browse cars"}>
              <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-4">
            <NextCard car={next} onClick={advance} />
            <Reviews />
          </div>
        </div>
      </div>

      <HeroSearch />
    </section>
  );
}

/** Real cut-out photo when the listing has one, otherwise the illustrated stand-in. */
function CarVisual({ car, className, priority, sizes }: { car?: CarCard; className?: string; priority?: boolean; sizes: string }) {
  if (car?.cutoutUrl) {
    return <Photo src={car.cutoutUrl} alt={car.title} width={1200} height={700} sizes={sizes} className={className} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />;
  }
  return <CarArt paint={paintHex(car?.colour)} className={className} />;
}

function Headline({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h1 className="text-[2.15rem] font-medium leading-[1.05] tracking-[-0.035em] text-foreground min-[420px]:text-[2.6rem] sm:text-6xl lg:text-[4.4rem]">
        <span className="inline-flex flex-wrap items-center gap-x-4">
          Inspected cars
          <span className="inline-flex -space-x-2 align-middle" aria-hidden>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-surface shadow-sm sm:h-12 sm:w-12 lg:h-14 lg:w-14">
              <BadgeCheck className="h-6 w-6 text-accent lg:h-7 lg:w-7" />
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-foreground sm:h-12 sm:w-12 lg:h-14 lg:w-14">
              <Zap className="h-6 w-6 fill-amber-300 text-amber-300 lg:h-7 lg:w-7" />
            </span>
          </span>
        </span>
        <br />
        from trusted dealers
      </h1>
    </div>
  );
}

function Reviews({ className }: { className?: string }) {
  const t = useTestimonials();
  const cities = useCities();
  const people = t.data?.slice(0, 3) ?? [];
  return (
    <div className={cn("w-56", className)}>
      <div className="flex -space-x-2">
        {people.map((p, i) => (
          <span key={p.id} className={cn("grid h-10 w-10 place-items-center rounded-full border-2 border-background text-sm font-bold text-foreground/80", AVATAR_TONES[i % AVATAR_TONES.length])} title={p.authorName}>
            {p.authorName.charAt(0)}
          </span>
        ))}
        <a href="#reviews" className="grid h-10 w-10 place-items-center rounded-full border-2 border-background bg-surface text-foreground" aria-label="Read reviews">
          <Plus className="h-4 w-4" />
        </a>
      </div>
      <p className="mt-3 text-sm leading-snug text-foreground/80">
        Rated by real buyers{cities.data?.length ? ` across ${cities.data.length} cities` : ""}{" "}
        <span className="inline-flex translate-y-0.5 gap-0.5 text-amber-500" role="img" aria-label="Highly rated">
          {Array.from({ length: 4 }, (_, i) => <Star key={i} className="h-3 w-3 fill-current" aria-hidden />)}
        </span>
      </p>
    </div>
  );
}

function InfoBlock({ car, loading }: { car?: CarCard; loading: boolean }) {
  if (!car) {
    return loading ? (
      <div className="space-y-3" aria-busy>
        <div className="h-9 w-32 animate-pulse rounded-lg bg-foreground/10" />
        <div className="h-3 w-24 animate-pulse rounded bg-foreground/10" />
        <div className="h-16 w-full animate-pulse rounded-lg bg-foreground/10" />
      </div>
    ) : (
      <div>
        <p className="text-4xl font-normal tracking-tight">Browse</p>
        <p className="mt-1 text-xs text-muted">All inspected cars</p>
      </div>
    );
  }
  return (
    <div>
      <p className="text-[2.6rem] font-normal leading-none tracking-tight">{car.model.name}</p>
      <p className="mt-2 text-xs text-muted">
        {car.bodyType?.name ?? car.brand.name} · {car.year}
        {car.isCertified && <span className="ml-1.5 font-semibold text-accent">Certified</span>}
      </p>
      <p className="mt-5 text-[13px] leading-relaxed text-foreground/85">
        {car.isCertified ? "Engineer-inspected with a full report. " : `Listed by ${car.dealer.businessName}. `}
        {formatKm(car.kmDriven)}, {titleCase(car.fuelType).toLowerCase()}, {ownerLabel(car.ownerCount).toLowerCase()}, now{" "}
        <span className="border-b border-foreground font-semibold">{formatPriceShort(car.expectedPrice)}</span>
        {car.city ? ` in ${car.city.name}.` : "."}
      </p>
    </div>
  );
}

function NextCard({ car, onClick }: { car?: CarCard; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!car}
      className="flex w-full items-center gap-3 rounded-[1.6rem] bg-white/95 p-2.5 text-left shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-60"
    >
      <span className="grid h-[68px] w-[84px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-background px-1.5">
        <CarVisual car={car} sizes="84px" className="max-h-full max-w-full object-contain" />
      </span>
      <span className="min-w-0">
        <span className="sr-only">Show next car: </span>
        <span className="block truncate text-sm font-semibold">{car ? car.model.name : "More cars"}</span>
        <span className="block truncate text-xs text-muted">{car ? `${car.brand.name} · ${formatPriceShort(car.expectedPrice)}` : "Loading…"}</span>
      </span>
    </button>
  );
}

function Dots({ count, active, onPick, className, vertical }: { count: number; active: number; onPick: (i: number) => void; className?: string; vertical?: boolean }) {
  return (
    <div className={cn("flex", vertical && "flex-col", className)}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(i)}
          className="group grid h-6 w-6 place-items-center rounded-full pointer-coarse:h-11 pointer-coarse:w-7"
          aria-label={`Show featured car ${i + 1}`}
          aria-current={i === active}
        >
          <span className={cn("block rounded-full transition-all", i === active ? cn("bg-foreground", vertical ? "h-5 w-1.5" : "h-1.5 w-5") : "h-1.5 w-1.5 bg-foreground/25 group-hover:bg-foreground/50")} />
        </button>
      ))}
    </div>
  );
}

function HeroSearch() {
  const router = useRouter();
  const cities = useCities();
  const [q, setQ] = useState("");
  const [citySlug, setCitySlug] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(`/used-cars${qs({ q: q.trim() || undefined, citySlug: citySlug || undefined })}`);
  }

  return (
    <div className="mt-6">
      <form onSubmit={submit} className="flex flex-col gap-2 rounded-[2rem] bg-surface p-2 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:flex-row sm:items-center sm:rounded-full">
        <label className="flex h-12 flex-1 items-center gap-3 rounded-full px-4">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          <span className="sr-only">Search by brand or model</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brand or model, e.g. Creta" className="w-full bg-transparent text-sm outline-none placeholder:text-muted/70" />
        </label>
        <span className="hidden h-6 w-px bg-border sm:block" aria-hidden />
        <div className="sm:w-56">
          <Dropdown
            label="City"
            variant="ghost"
            className="h-12 hover:bg-background/60"
            icon={<MapPin className="h-4 w-4" aria-hidden />}
            value={citySlug}
            onChange={setCitySlug}
            options={[{ value: "", label: "All cities" }, ...(cities.data?.map((c) => ({ value: c.slug, label: c.name })) ?? [])]}
          />
        </div>
        <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-sm font-semibold text-white transition-colors hover:bg-accent">
          Search cars <ArrowUpRight className="h-4 w-4" aria-hidden />
        </button>
      </form>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-1 text-xs">
        {BUDGETS.map((b) => (
          <Link
            key={b.label}
            href={`/used-cars${qs({ minPrice: "min" in b ? b.min : undefined, maxPrice: "max" in b ? b.max : undefined })}`}
            className="shrink-0 rounded-full border border-foreground/10 px-3.5 py-1.5 pointer-coarse:py-3 font-medium text-foreground/75 transition-colors hover:border-foreground hover:text-foreground"
          >
            {b.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
