/** Loading screens: a quiet brand loader for page changes, and skeletons shaped like the real pages. */
import { cn } from "@/lib/format";

function Mark() {
  return (
    <span className="relative grid h-14 w-14 place-items-center" aria-hidden>
      <span className="animate-loader-ring absolute inset-0 rounded-[1.1rem] bg-accent" />
      <span className="relative grid h-14 w-14 place-items-center overflow-hidden rounded-[1.1rem] bg-accent shadow-[0_10px_30px_-10px_var(--accent)]">
        <span className="absolute -bottom-4 -left-1.5 h-10 w-[4.5rem] rounded-[50%] border-[4px] border-white/90" />
        <span className="absolute -bottom-7 -left-1.5 h-10 w-[4.5rem] rounded-[50%] border-[4px] border-white/60" />
      </span>
    </span>
  );
}

export function PageLoader({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("animate-loader-in flex min-h-[60vh] flex-col items-center justify-center gap-6", className)}>
      <Mark />
      <div className="flex flex-col items-center gap-3">
        <p className="text-lg font-semibold tracking-tight">
          Vahan Souq<span className="text-accent">.</span>
        </p>
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-foreground/10">
          <div className="animate-loader-bar h-full w-2/5 rounded-full bg-foreground" />
        </div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted">{label}</p>
      </div>
    </div>
  );
}

/** Shimmer block: pill-shaped unless the caller gives its own corner radius. */
const S = ({ className = "" }: { className?: string }) => <div className={cn("shimmer", /\brounded-/.test(className) ? "" : "rounded-full", className)} />;

/** Mirrors the Buy car page: tabs, title, search box, card grid + quick-look panel. */
export function ListingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-2" role="status" aria-label="Loading cars">
      <div className="flex gap-2"><S className="h-10 w-28" /><S className="h-10 w-28" /><S className="h-10 w-28" /></div>
      <div className="mt-6 flex items-center gap-4"><S className="h-11 w-11" /><S className="h-10 w-64" /></div>
      <S className="mt-6 h-[116px] w-full rounded-[2.2rem]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="rounded-[2rem] bg-surface p-4">
              <S className="h-5 w-1/2" />
              <S className="mt-2 h-3 w-1/4" />
              <S className="mt-4 aspect-[16/9] w-full rounded-[1.6rem]" />
              <div className="mt-3 flex gap-1.5"><S className="h-7 w-16" /><S className="h-7 w-14" /><S className="h-7 w-16" /></div>
              <S className="mt-4 h-7 w-1/3" />
            </div>
          ))}
        </div>
        <div className="hidden rounded-[2rem] bg-surface p-5 lg:block">
          <S className="h-5 w-1/2" />
          <S className="mt-4 aspect-[16/10] w-full rounded-[1.6rem]" />
          <S className="mt-4 h-24 w-full rounded-[1.6rem]" />
          <S className="mt-4 h-24 w-full rounded-[1.6rem]" />
          <S className="mt-4 h-12 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Mirrors a car page: section tabs, car card with stage, price box + inspection panel. */
export function CarSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-2" role="status" aria-label="Loading car">
      <div className="flex gap-2"><S className="h-10 w-24" /><S className="h-10 w-32" /><S className="h-10 w-28" /><S className="h-10 w-24" /></div>
      <div className="mt-5 flex items-center gap-3"><S className="h-11 w-11" /><S className="h-4 w-72" /></div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          <div className="rounded-[2.2rem] bg-surface p-6">
            <S className="h-8 w-2/3" />
            <S className="mt-2 h-3 w-1/4" />
            <div className="mt-5 flex flex-wrap gap-1.5">{Array.from({ length: 7 }, (_, i) => <S key={i} className="h-7 w-20" />)}</div>
            <S className="mt-5 aspect-[4/3] w-full rounded-[1.6rem] sm:aspect-[16/8.5]" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <S key={i} className="h-28 rounded-[1.6rem]" />)}</div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[2rem] bg-surface p-5"><S className="h-9 w-1/2" /><div className="mt-4 grid grid-cols-2 gap-2"><S className="h-11" /><S className="h-11" /></div></div>
          <div className="rounded-[2rem] bg-surface p-5"><S className="h-7 w-1/3" /><S className="mt-4 h-40 w-full rounded-[1.6rem]" /><S className="mt-4 h-56 w-full rounded-[1.6rem]" /></div>
        </div>
      </div>
    </div>
  );
}
