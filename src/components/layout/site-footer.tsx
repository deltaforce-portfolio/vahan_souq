import Link from "next/link";
import { Logo } from "./site-header";
import { BUDGETS } from "@/lib/config/constants";
import { CARS, CITIES } from "@/lib/mock/data";

function budgetHref(b: (typeof BUDGETS)[number]) {
  const p = new URLSearchParams();
  if ("min" in b) p.set("minPrice", String(b.min));
  if ("max" in b) p.set("maxPrice", String(b.max));
  return `/used-cars?${p}`;
}

const COLS = [
  {
    title: "Services",
    links: [
      { href: "/book", label: "Book a PDI" },
      { href: "/sample-report", label: "Sample report" },
      { href: "/#iq-certified", label: "IQ Certification" },
      { href: "/sell", label: "Sell your car" },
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
    title: "By city",
    links: CITIES.filter((c) => CARS.some((car) => car.city?.slug === c.slug && (car.status === "LIVE" || car.status === "BOOKED"))).map((c) => ({
      href: `/used-cars/${c.slug}`,
      label: `Used cars in ${c.name}`,
    })),
  },
  {
    title: "Dealers",
    links: [
      { href: "/become-dealer", label: "Become a dealer" },
      { href: "/login", label: "Dealer login" },
      { href: "/guides", label: "Buying guides" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="cv-auto theme-island mx-2 mb-2 mt-10 rounded-[2.25rem] bg-foreground text-white/70 sm:mx-4 sm:mb-4">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 text-sm sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.3fr_repeat(6,1fr)]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs">260-point car inspections, IQ Certified used cars, car loans and motor insurance.</p>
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
