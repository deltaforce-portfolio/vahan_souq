/** Split layout for the login and sign-up pages: a dark showcase panel beside the form. */
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Logo } from "../site-header";

export function AuthShell({ showcase, children }: { showcase: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 pt-2 lg:min-h-[calc(100vh-7rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      {showcase}
      <div className="flex items-start justify-center lg:items-center">
        <div className="w-full max-w-[460px] py-2 lg:py-10">{children}</div>
      </div>
    </div>
  );
}

export function Showcase({
  eyebrow,
  title,
  body,
  car,
  points,
  quote,
}: {
  eyebrow: string;
  title: ReactNode;
  body: string;
  car: string;
  points: string[];
  quote?: { text: string; name: string; meta: string };
}) {
  return (
    <aside className="theme-island relative flex flex-col overflow-hidden rounded-[2.5rem] bg-foreground p-6 text-white sm:p-8 lg:p-10">
      {/* spotlight + floor */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_60%_58%,rgba(255,255,255,0.14),transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-white/[0.04] to-transparent" aria-hidden />

      <div className="relative hidden lg:block">
        <Logo onDark />
      </div>

      <div className="relative lg:mt-12">
        <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/55">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> {eyebrow}
        </p>
        <h2 className="mt-3 text-[clamp(1.9rem,3.6vw,3.2rem)] font-light leading-[1.05] tracking-[-0.035em]">{title}</h2>
        <p className="mt-3 hidden max-w-md text-sm leading-relaxed text-white/60 sm:block">{body}</p>
      </div>

      <div className="relative -mx-2 mt-4 flex flex-1 items-end justify-center lg:mt-6">
        <span className="absolute bottom-[6%] left-[14%] right-[14%] h-[14%] rounded-[50%] bg-black/70 blur-2xl" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={car} alt="" className="animate-car-in relative max-h-32 w-[86%] object-contain sm:max-h-56 lg:max-h-72" />
      </div>

      <ul className="relative mt-6 hidden gap-2 sm:flex sm:flex-wrap">
        {points.map((p) => (
          <li key={p} className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs text-white/80">
            <Check className="h-3.5 w-3.5 text-ok" aria-hidden /> {p}
          </li>
        ))}
      </ul>

      {quote && (
        <figure className="relative mt-6 hidden border-t border-white/10 pt-6 lg:block">
          <blockquote className="text-[15px] leading-relaxed text-white/85">“{quote.text}”</blockquote>
          <figcaption className="mt-3 flex items-center gap-3 text-xs text-white/50">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm text-white">{quote.name.charAt(0)}</span>
            {quote.name} · {quote.meta}
          </figcaption>
        </figure>
      )}
    </aside>
  );
}
