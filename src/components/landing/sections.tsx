/**
 * Server-rendered landing sections: the inspection band, service tiles, guides rail, booking steps and FAQ.
 * The hero (./hero) and the live-data sections (./discover) are client components. Full width, theme tokens throughout.
 * Also exports SectionHead, the § heading used by the inner pages (loans, insurance, sample report).
 */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileText, IndianRupee, MessageCircle, ShieldCheck, type LucideIcon } from "lucide-react";
import { asset } from "@/lib/utils/asset";
import { cn } from "@/lib/utils/format";
import { GUIDES } from "../guides/content";
import { CHECKPOINTS, FAQS, IQ_FEE, MODULES, TRACK } from "./content";
import { display, mono, RowHead, wrap } from "./kit";

export { display, mono, RowHead, wrap };

/** Section opener used by the inner pages: a ruled line with a § number on the left rail. */
export function SectionHead({ n, label, title, children, onDark }: { n: string; label: string; title: React.ReactNode; children?: React.ReactNode; onDark?: boolean }) {
  return (
    <div className={cn("grid gap-4 border-t pt-5 lg:grid-cols-[15rem_1fr]", onDark ? "border-white/15" : "border-foreground/15")}>
      <p className={cn(mono, onDark ? "text-white/50" : "text-muted")}>
        § {n} <span className="mx-1 opacity-50">/</span> {label}
      </p>
      <div>
        <h2 className={display}>{title}</h2>
        {children && <p className={cn("mt-5 max-w-2xl text-lg", onDark ? "text-white/65" : "text-muted")}>{children}</p>}
      </div>
    </div>
  );
}

/* ───────────────────────── inspection band ───────────────────────── */

export function InspectBand() {
  return (
    <section id="iq-certified" className="scroll-mt-24 px-2 pt-16 sm:px-3 sm:pt-20">
      <div className={cn(wrap, "theme-island overflow-hidden rounded-[2rem] bg-foreground py-14 text-white sm:py-16")}>
        <RowHead onDark label="Inspect before you pay" title={`What the ${CHECKPOINTS} checks cover.`} href="/sample-report" cta="See a sample report">
          An engineer checks the car where it is, with live photos and video as evidence. Our team reviews the report before it reaches you.
        </RowHead>
        <ol className="grid gap-px overflow-hidden rounded-[1.5rem] bg-white/10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
          {MODULES.map((m, i) => (
            <li key={m.title} className="flex flex-col bg-foreground p-5 sm:p-6">
              <span className="font-mono text-3xl font-bold tracking-[-0.04em] text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-6 font-semibold">{m.title}</span>
              <span className="mt-1 text-sm text-white/60">{m.body}</span>
            </li>
          ))}
          <li className="hidden bg-foreground sm:flex lg:flex 2xl:hidden">
            <Link href="/sample-report" className="group flex flex-1 flex-col justify-between p-5 transition-colors hover:bg-white/[0.04] sm:p-6">
              <FileText className="h-7 w-7 text-white/40 transition-colors group-hover:text-accent" aria-hidden />
              <span className="inline-flex items-center gap-1.5 font-semibold">Every check, in a sample report <ArrowUpRight className="h-4 w-4" aria-hidden /></span>
            </Link>
          </li>
        </ol>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {[
            { href: "/book?service=PDI_NEW", title: "New car PDI", note: "At the showroom or stockyard, before delivery", photo: "innova-crysta" },
            { href: "/book?service=PDI_USED", title: "Used car PDI", note: "Wherever the seller has the car, before you pay", photo: "brezza" },
          ].map((t) => (
            <Link key={t.href} href={t.href} className="group relative flex min-h-[11rem] flex-col justify-end overflow-hidden rounded-[1.5rem] p-5">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static photos */}
              <img src={asset(`/cars/${t.photo}.jpg`)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" aria-hidden />
              <span className="relative flex items-end justify-between gap-3">
                <span>
                  <span className="block text-xl font-semibold">{t.title}</span>
                  <span className="mt-1 block text-sm text-white/75">{t.note}</span>
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent"><ArrowRight className="h-5 w-5" aria-hidden /></span>
              </span>
            </Link>
          ))}
          <Link href="/?service=IQ_CERTIFICATION#book" className="group flex min-h-[11rem] flex-col justify-between rounded-[1.5rem] bg-white/[0.06] p-5 transition-colors hover:bg-white/10">
            <span className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent"><BadgeCheck className="h-4 w-4" aria-hidden />IQ Certified</span>
              <ArrowUpRight className="h-5 w-5 text-white/50 transition-colors group-hover:text-white" aria-hidden />
            </span>
            <span>
              <span className="block text-4xl font-semibold tracking-[-0.03em]">{IQ_FEE}</span>
              <span className="mt-1 block text-sm text-white/65">per car, plus GST. The approved report goes on the listing with the IQ CERTIFIED badge.</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── image tiles ───────────────────────── */

export interface Tile {
  href: string;
  title: string;
  note: string;
  /** A photo from /public/cars, or an icon on a plain panel. */
  photo?: string;
  icon?: LucideIcon;
}

function TileCard({ t }: { t: Tile }) {
  const Icon = t.icon;
  return (
    <Link href={t.href} className="group relative flex min-h-[13rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-surface p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,0.4)]">
      {t.photo ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- small static photos */}
          <img src={asset(`/cars/${t.photo}.jpg`)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" aria-hidden />
        </>
      ) : (
        Icon && (
          <span className="absolute right-5 top-5 grid h-14 w-14 place-items-center rounded-2xl bg-background text-accent transition-colors group-hover:bg-accent group-hover:text-white">
            <Icon className="h-6 w-6" aria-hidden />
          </span>
        )
      )}
      <span className={cn("relative flex items-end justify-between gap-3", t.photo && "text-[#fafafa]")}>
        <span>
          <span className="block text-xl font-semibold tracking-[-0.02em]">{t.title}</span>
          <span className={cn("mt-1 block text-sm", t.photo ? "text-[#fafafa]/75" : "text-muted")}>{t.note}</span>
        </span>
        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors", t.photo ? "bg-white/15 group-hover:bg-accent" : "bg-background group-hover:bg-accent group-hover:text-white")}>
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

/** Sell and finance side by side: two groups of tiles under one heading. */
export function SellAndFinance() {
  const groups: { title: string; tiles: Tile[] }[] = [
    {
      title: "Sell",
      tiles: [
        { href: "/sell", title: "Sell your car", note: "List it yourself, take OTP-verified enquiries", photo: "i20" },
        { href: "/become-dealer", title: "Become a dealer", note: "Bulk-listing plans and a lead manager", photo: "xuv700" },
      ],
    },
    {
      title: "Loans & insurance",
      tiles: [
        { href: "/loans", title: "Car loan", note: "New or used, apply once and follow the status", icon: IndianRupee },
        { href: "/insurance", title: "Motor insurance", note: "New policy or renewal, quotes in your dashboard", icon: ShieldCheck },
      ],
    },
  ];
  return (
    <section id="sell" className={cn(wrap, "scroll-mt-24 pt-16 sm:pt-20")}>
      <RowHead label="Sell · Finance · Insure" title="The rest of the deal, here too." />
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((g) => (
          <div key={g.title}>
            <p className={cn(mono, "mb-3 text-muted")}>{g.title}</p>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {g.tiles.map((t) => <TileCard key={t.href} t={t} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── how it works ───────────────────────── */

export function HowItWorks() {
  return (
    <section id="how-it-works" className={cn(wrap, "scroll-mt-24 pt-16 sm:pt-20")}>
      <RowHead label="How a PDI works" title="From booking to report, one status line." href="/book" cta="Book now">
        Follow every step from your dashboard.
      </RowHead>
      <ol className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 xl:grid-cols-6">
        {TRACK.map((t, i) => {
          const last = i === TRACK.length - 1;
          return (
            <li key={t.code} className={cn("w-[72%] shrink-0 snap-start rounded-[1.5rem] p-5 sm:w-auto", last ? "bg-accent text-white" : "bg-surface")}>
              <p className={cn("font-mono text-xs font-bold uppercase tracking-[0.18em]", last ? "text-white/80" : "text-accent")}>
                {String(i + 1).padStart(2, "0")} · {t.code}
              </p>
              <p className="mt-6 text-lg font-semibold leading-snug">{t.title}</p>
              <p className={cn("mt-1 text-sm", last ? "text-white/80" : "text-muted")}>{t.body}</p>
              {t.whatsapp && (
                <p className={cn("mt-3 inline-flex items-center gap-1.5 text-xs", last ? "text-white" : "text-success")}>
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden /> WhatsApp update
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ───────────────────────── guides ───────────────────────── */

export function GuidesRail() {
  return (
    <section className={cn(wrap, "pt-16 sm:pt-20")}>
      <RowHead label="Guides" title="Before you buy, read this." href="/guides" cta="All guides" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:grid-cols-5">
        {GUIDES.map((g, i) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="group flex w-[80%] shrink-0 snap-start flex-col justify-between rounded-[1.75rem] bg-surface p-6 transition-colors hover:bg-foreground hover:text-white sm:w-auto sm:first:col-span-2 xl:first:col-span-1">
            <span className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
              <FileText className="h-4 w-4 opacity-40" aria-hidden />
            </span>
            <span className="mt-10">
              <span className="block text-lg font-semibold leading-snug">{g.short}</span>
              <span className="mt-2 line-clamp-3 block text-sm text-muted transition-colors group-hover:text-white/70">{g.description}</span>
            </span>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">Read <ArrowUpRight className="h-4 w-4" aria-hidden /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

export function Notes() {
  return (
    <section id="faq" className={cn(wrap, "scroll-mt-24 pt-16 sm:pt-20")}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
        <RowHead label="FAQ" title="Questions people ask us." />
        <div>
          {FAQS.map((f) => (
            <details key={f.q} className="group border-t border-foreground/15 last:border-b [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-5">
                <span className="text-lg font-medium transition-colors group-hover:text-accent">{f.q}</span>
                <span className="font-mono text-xl leading-none text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="-mt-1 max-w-3xl pb-6 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
