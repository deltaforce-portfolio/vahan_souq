import Link from "next/link";
import { ArrowUp, ArrowUpRight, Check, Plus } from "lucide-react";
import { Logo } from "./site-header";
import { BUDGETS } from "@/lib/config/constants";
import { CARS, CITIES } from "@/lib/mock/data";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

function budgetHref(b: (typeof BUDGETS)[number]) {
  const p = new URLSearchParams();
  if ("min" in b) p.set("minPrice", String(b.min));
  if ("max" in b) p.set("maxPrice", String(b.max));
  return `/used-cars?${p}`;
}

type FooterLink = { href: string; label: string };
type FooterGroup = { title: string; links: FooterLink[] };

const LIVE_COLS: FooterGroup[] = [
  {
    title: "Services",
    links: [
      { href: "/book", label: "Book a PDI" },
      { href: "/#iq-certified", label: "IQ Certification" },
      { href: "/loans", label: "Car loans" },
      { href: "/insurance", label: "Motor insurance" },
    ],
  },
  {
    title: "Buy",
    links: [
      { href: "/marketplace", label: "Marketplace" },
      { href: "/used-cars", label: "All used cars" },
      { href: "/used-cars?certified=true", label: "Certified cars" },
      { href: "/used-cars?sort=newest", label: "Fresh arrivals" },
      { href: "/compare", label: "Compare cars" },
    ],
  },
  {
    title: "Sell & dealers",
    links: [
      { href: "/sell", label: "Sell your car" },
      { href: "/become-dealer", label: "Become a dealer" },
      { href: "/login?as=staff", label: "Dealer login" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/guides", label: "Buying guides" },
      { href: "/sample-report", label: "Sample report" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

/** Until every service opens, one group says what is on the way. */
const SOON_COLS: FooterGroup[] = [
  {
    title: "Services",
    links: [
      { href: "/book", label: "Book a PDI" },
      { href: "/sample-report", label: "Sample report" },
      { href: "/guides", label: "Buying guides" },
    ],
  },
  {
    title: "Coming soon",
    links: [
      { href: "/marketplace", label: "Buy a car" },
      { href: "/sell", label: "Sell your car" },
      { href: "/loans", label: "Car loans" },
      { href: "/insurance", label: "Motor insurance" },
      { href: "/#iq-certified", label: "IQ Certification" },
      { href: "/become-dealer", label: "For dealers" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/login?as=staff", label: "Staff login" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
];

const COLS = ALL_SERVICES_LIVE ? LIVE_COLS : SOON_COLS;

const live = CARS.filter((c) => c.status === "LIVE" || c.status === "BOOKED");

/** Shortcut searches, shown as compact chips rather than long columns. */
const LIVE_BROWSE: FooterGroup[] = [
  { title: "Budget", links: BUDGETS.map((b) => ({ href: budgetHref(b), label: b.label })) },
  {
    title: "Fuel & gearbox",
    links: [
      { href: "/used-cars?fuelTypes=PETROL", label: "Petrol" },
      { href: "/used-cars?fuelTypes=DIESEL", label: "Diesel" },
      { href: "/used-cars?fuelTypes=CNG", label: "CNG" },
      { href: "/used-cars?fuelTypes=ELECTRIC", label: "Electric" },
      { href: "/used-cars?transmissions=AUTOMATIC", label: "Automatic" },
    ],
  },
  {
    title: "City",
    links: CITIES.filter((c) => live.some((car) => car.city?.slug === c.slug)).map((c) => ({ href: `/used-cars/${c.slug}`, label: c.name })),
  },
];

const BROWSE = ALL_SERVICES_LIVE ? LIVE_BROWSE : [];

const POINTS = ALL_SERVICES_LIVE
  ? ["260-point inspection", "IQ Certified listings", "Loans and insurance in one place"]
  : ["260-point inspection", "Every report reviewed by our team", "PDF and web link you can share"];

const LEGAL: FooterLink[] = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/credits", label: "Photo credits" },
];

/** One closed-by-default group of the phone footer. The shared `name` keeps a single group open at a time. */
function FoldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details name="footer" className="group border-t border-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[15px] font-medium text-white [&::-webkit-details-marker]:hidden">
        {title}
        <Plus className="h-4 w-4 text-white/60 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden />
      </summary>
      <nav aria-label={title} className="pb-3">{children}</nav>
    </details>
  );
}

/** Phone footer: everything folded away. Book and Buy are left to the bottom bar, which is always on screen there. */
function CompactFooter() {
  return (
    <div className="px-5 pb-2 pt-4 text-sm sm:hidden">
      <div className="flex items-center justify-between pb-4">
        <Logo onDark />
        <a href="#" aria-label="Back to top" className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white">
          <ArrowUp className="h-4 w-4" aria-hidden />
        </a>
      </div>
      {COLS.map((c) => (
        <FoldGroup key={c.title} title={c.title}>
          <ul className="grid grid-cols-2 gap-x-4">
            {c.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </FoldGroup>
      ))}
      {BROWSE.length > 0 && (
        <FoldGroup title="Browse used cars">
          {BROWSE.map((g) => (
            <div key={g.title} className="pb-2">
              <p className="text-xs text-white/60">{g.title}</p>
              <ul className="flex flex-wrap gap-x-5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="flex min-h-11 items-center hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </FoldGroup>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/10 pt-1 text-xs">
        <ul className="flex gap-x-5">
          {LEGAL.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex min-h-11 items-center hover:text-white">{l.label}</Link>
            </li>
          ))}
        </ul>
        <span className="py-2">© Vahan Souq</span>
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="cv-auto theme-island mx-2 mb-2 mt-10 overflow-hidden rounded-[1.75rem] bg-foreground text-white/65 sm:mx-4 sm:mb-4 sm:rounded-[2.25rem]">
      <CompactFooter />
      <div className="hidden sm:block">
        {/* call to action */}
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-8">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">Before you pay</p>
              <h2 className="mt-3 max-w-xl text-3xl font-medium leading-tight tracking-[-0.03em] text-white sm:text-4xl">
                Buying a used car? <span className="text-accent">Have it inspected</span> first.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/book" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover">
                Book a PDI <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href={ALL_SERVICES_LIVE ? "/used-cars" : "/sample-report"} className="inline-flex h-12 items-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition-colors hover:border-white/50">
                {ALL_SERVICES_LIVE ? "Browse cars" : "See a sample report"}
              </Link>
            </div>
          </div>
        </div>

        {/* brand + links */}
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 text-sm sm:px-8 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Logo onDark />
            <p className="mt-4 max-w-xs leading-relaxed">{ALL_SERVICES_LIVE ? "Car inspections, IQ Certified used cars, car loans and motor insurance, from one team." : "Car inspections before you pay, for new and used cars."}</p>
            <ul className="mt-5 space-y-2">
              {POINTS.map((p) => (
                <li key={p} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text-white"><Check className="h-3 w-3" aria-hidden /></span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-white">{c.title}</p>
              <ul className="space-y-2.5 pointer-coarse:space-y-0">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-block transition-colors hover:text-white pointer-coarse:py-3">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* browse used cars */}
        {BROWSE.length > 0 && (
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <nav aria-label="Browse used cars" className="grid gap-4 rounded-3xl bg-white/[0.04] p-5 sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Browse used cars</p>
              {BROWSE.map((g) => (
                <div key={g.title} className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
                  <span className="w-32 shrink-0 text-xs text-white/60">{g.title}</span>
                  <ul className="flex flex-wrap gap-2">
                    {g.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="inline-flex h-10 items-center rounded-full border border-white/10 px-3.5 text-[13px] sm:h-9 pointer-coarse:h-11 transition-colors hover:border-white/40 hover:text-white">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        )}

        {/* bottom bar */}
        <div className={`mx-auto ${BROWSE.length > 0 ? "mt-10 " : ""}max-w-7xl px-4 sm:px-8`}>
          <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
            <span>© Vahan Souq. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {LEGAL.map((l) => (
                <Link key={l.href} href={l.href} className="inline-block transition-colors hover:text-white pointer-coarse:py-3.5">{l.label}</Link>
              ))}
              <a href="#" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                Back to top
                <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15"><ArrowUp className="h-3.5 w-3.5" aria-hidden /></span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
