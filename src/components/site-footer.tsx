import Link from "next/link";
import { Logo } from "./site-header";
import { BUDGETS } from "@/lib/constants";

function budgetHref(b: (typeof BUDGETS)[number]) {
  const p = new URLSearchParams();
  if ("min" in b) p.set("minPrice", String(b.min));
  if ("max" in b) p.set("maxPrice", String(b.max));
  return `/used-cars?${p}`;
}

const COLS = [
  {
    title: "Buy",
    links: [
      { href: "/used-cars", label: "All used cars" },
      { href: "/used-cars?certified=true", label: "Certified cars" },
      { href: "/used-cars?featured=true", label: "Featured cars" },
      { href: "/used-cars?sort=newest", label: "Fresh arrivals" },
    ],
  },
  { title: "By budget", links: BUDGETS.map((b) => ({ href: budgetHref(b), label: b.label })) },
  {
    title: "By fuel",
    links: [
      { href: "/used-cars?fuelTypes=PETROL", label: "Petrol cars" },
      { href: "/used-cars?fuelTypes=DIESEL", label: "Diesel cars" },
      { href: "/used-cars?fuelTypes=CNG", label: "CNG cars" },
      { href: "/used-cars?fuelTypes=ELECTRIC", label: "Electric cars" },
      { href: "/used-cars?transmissions=AUTOMATIC", label: "Automatic cars" },
    ],
  },
  {
    title: "Dealers",
    links: [
      { href: "/become-dealer", label: "Become a dealer" },
      { href: "/login", label: "Dealer login" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="theme-island mx-2 mb-2 mt-10 rounded-[2.25rem] bg-foreground text-white/70 sm:mx-4 sm:mb-4">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 text-sm md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs">Inspected used cars from verified dealers across India.</p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="mb-3 font-semibold text-white">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:justify-between">
          <span>© Vahan Souq. All rights reserved.</span>
          <span>About · Contact · Privacy · Terms · <Link href="/credits" className="hover:text-white">Photo credits</Link></span>
        </div>
      </div>
    </footer>
  );
}
