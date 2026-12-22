/** ₹5,85,000 → "₹5.85 Lakh"; ≥1 crore → "₹1.2 Cr" */
export function formatPriceShort(rupees: number | null | undefined): string {
  if (rupees == null) return "Price on request";
  if (rupees >= 1e7) return `₹${trim(rupees / 1e7)} Cr`;
  if (rupees >= 1e5) return `₹${trim(rupees / 1e5)} Lakh`;
  return formatINR(rupees);
}

export function formatINR(rupees: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(rupees);
}

export function formatKm(km: number | null | undefined): string {
  if (km == null) return "—";
  return `${new Intl.NumberFormat("en-IN").format(km)} km`;
}

export function ownerLabel(n: number | null | undefined): string {
  if (!n) return "—";
  return ["", "1st owner", "2nd owner", "3rd owner"][n] ?? `${n}th owner`;
}

export function titleCase(s: string): string {
  if (/^(CNG|LPG|EV|AMT|CVT|DCT)$/.test(s)) return s;
  return s.charAt(0) + s.slice(1).toLowerCase();
}

function trim(n: number) {
  return n.toFixed(2).replace(/\.?0+$/, "");
}

/** Standard reducing-balance EMI. */
export function emi(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  return (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
}

export function carHref(car: { slug: string; city: { slug: string } | null }) {
  return `/used-cars/${car.city?.slug ?? "india"}/${car.slug}`;
}

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}
