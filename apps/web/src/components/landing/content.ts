/**
 * Landing-page copy, from the Vahan Souq product requirements (customer-facing parts only).
 * Keep claims here in line with what the platform actually offers: no invented prices, stats or reviews.
 * The only fixed price in the requirements is the IQ Certification fee; PDI prices vary by vehicle segment.
 * Anything illustrative (sample readings, sample checkpoint results) is labelled "sample" where it is shown.
 */
import type { ServiceId } from "@/lib/schemas/service-request";
import { ALL_SERVICES_LIVE } from "@/lib/config/launch";

export const IQ_FEE = "₹1,299";
export const CHECKPOINTS = 260;

/** The services in the index, one tile each. */
export const SERVICES_INDEX: { code: string; id: string; title: string; who: string; get: string; cta: { label: string; href: string } }[] = [
  {
    code: "PDI-N",
    id: "pdi",
    title: "New car PDI",
    who: "Buying a new car",
    get: "260-point check at the showroom or stockyard, before you take delivery",
    cta: { label: "Book", href: "/book?service=PDI_NEW" },
  },
  {
    code: "PDI-U",
    id: "pdi-used",
    title: "Used car PDI",
    who: "Buying a used car",
    get: "260-point check at the seller's or dealer's location, before you pay",
    cta: { label: "Book", href: "/book?service=PDI_USED" },
  },
  {
    code: "MKT",
    id: "marketplace",
    title: "IQ Certified marketplace",
    who: "Looking for a car",
    get: "Used cars with the 260-point report attached, EMI calculator, OTP-verified enquiries",
    cta: { label: ALL_SERVICES_LIVE ? "Browse" : "Coming soon", href: "/marketplace" },
  },
  {
    code: "LOAN",
    id: "loans",
    title: "Car loans",
    who: "Financing a new or used car",
    get: "Eligibility check, one-time document upload, live application status",
    cta: { label: ALL_SERVICES_LIVE ? "Ask" : "Coming soon", href: "/loans" },
  },
  {
    code: "INS",
    id: "insurance",
    title: "Motor insurance",
    who: "New policy or renewal",
    get: "Quotes and payment links delivered to your dashboard",
    cta: { label: ALL_SERVICES_LIVE ? "Quote" : "Coming soon", href: "/insurance" },
  },
];

/** The seven modules of the 260-point checklist, with where they sit on the hero car (% of the cut-out image). */
export const MODULES: { title: string; body: string; spot?: [number, number] }[] = [
  { title: "Exterior & paint depth", body: "Panel-by-panel paint depth readings to find repainted or repaired areas.", spot: [66, 47] },
  { title: "Engine & fluids", body: "Engine bay, leaks, fluid levels and condition.", spot: [24, 33] },
  { title: "OBD-II diagnostics", body: "Scanner check for stored and pending fault codes.", spot: [42, 24] },
  { title: "Underbody & suspension", body: "Rust, damage, bushes, shock absorbers and steering linkages.", spot: [74, 70] },
  { title: "Interior & electronics", body: "Controls, infotainment, AC, windows, lights and warning lamps.", spot: [80, 23] },
  { title: "Tyres & brakes", body: "Tread, wear pattern, tyre age, discs, pads and handbrake.", spot: [48, 80] },
  { title: "Road test", body: "Drivability, gearshifts, noises, braking and alignment on the road." },
];

/** Checkpoints shown as warning / fail on the sample strip (1-based). Illustration only. */
export const SAMPLE_FLAGS: Record<number, "warn" | "fail"> = { 14: "warn", 37: "warn", 38: "warn", 91: "fail", 152: "warn", 203: "warn", 231: "fail" };

/** Sample paint-depth readings in microns, shown on the top-view drawing. Illustration only. */
export const SAMPLE_PAINT: { panel: string; um: number; x: number; y: number; align: "l" | "r" }[] = [
  { panel: "Bonnet", um: 118, x: 50, y: 14, align: "r" },
  { panel: "Front-left wing", um: 112, x: 18, y: 24, align: "l" },
  { panel: "Front-left door", um: 109, x: 18, y: 44, align: "l" },
  { panel: "Rear-left door", um: 121, x: 18, y: 62, align: "l" },
  { panel: "Front-right door", um: 115, x: 82, y: 44, align: "r" },
  { panel: "Rear-right door", um: 264, x: 82, y: 62, align: "r" },
  { panel: "Roof", um: 116, x: 50, y: 50, align: "r" },
  { panel: "Boot lid", um: 111, x: 50, y: 88, align: "r" },
];

/** The booking as a status line, in the order a customer sees it. */
export const TRACK: { code: string; title: string; body: string; whatsapp?: boolean }[] = [
  { code: "BOOKED", title: "Pick the car and a slot", body: "New or used car PDI, city, pincode and time slot.", whatsapp: true },
  { code: "PAID", title: "Pay online", body: "UPI, cards or netbanking. GST invoice generated automatically." },
  { code: "ASSIGNED", title: "Engineer assigned", body: "See who is coming and track their status.", whatsapp: true },
  { code: "ON SITE", title: "260 checkpoints", body: "Live photos and walkaround video for the record." },
  { code: "QC", title: "Quality review", body: "Our team reviews the report before it is released." },
  { code: "RELEASED", title: "Report in your hands", body: "PDF and a web link you can share with family, the seller or your bank.", whatsapp: true },
];

export const SELLER_ROWS: { label: string; owner: string; dealer: string }[] = [
  { label: "How you pay", owner: "One-time fee for a single listing", dealer: "Monthly or quarterly bulk-listing plan" },
  { label: "Adding cars", owner: "Enter details and upload photos yourself", dealer: "One by one, or import an Excel/CSV file" },
  { label: "IQ Certification", owner: `Optional, ${IQ_FEE} + GST`, dealer: `Per car at ${IQ_FEE}, paid online or from wallet credits` },
  { label: "Enquiries", owner: "OTP-verified buyers, managed from your dashboard", dealer: "Lead manager for enquiries, test drives and loan interest" },
  { label: "Selling done?", owner: "Close the listing", dealer: "Mark the car as sold" },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is a PDI?",
    a: "A Pre-Delivery Inspection is a 260-point check of a car before you take delivery or pay for it. For a new car it happens at the showroom or stockyard; for a used car, at the seller's or dealer's location.",
  },
  {
    q: "Why inspect a brand-new car?",
    a: "Issues such as paint repairs, panel damage or fault codes are easier to get fixed before delivery than after you have signed for the car. The report gives you documented findings to show the dealer.",
  },
  {
    q: "What does IQ Certified mean?",
    a: `The car has passed a 260-point inspection by a Vahan Souq engineer and the report has been approved by our team. ${
      ALL_SERVICES_LIVE
        ? `Certified cars carry the IQ CERTIFIED badge on the marketplace with the report attached. Certification costs ${IQ_FEE} + GST per car.`
        : `When our marketplace opens after launch, certified cars will carry the IQ CERTIFIED badge with the report attached. Certification will cost ${IQ_FEE} + GST per car.`
    }`,
  },
  {
    q: "How do I receive the inspection report?",
    a: "After our team reviews it, the report is available in your dashboard as a PDF and as a web link you can share with family, a seller or your bank.",
  },
  {
    q: "How can I pay?",
    a: "Online with UPI, debit or credit cards, or netbanking. A GST invoice is generated for every payment.",
  },
  ALL_SERVICES_LIVE
    ? {
        q: "Do you help with car loans and insurance?",
        a: "Yes. Request a new or used car loan, or a new or renewal insurance policy. Upload your documents and track the status from your dashboard.",
      }
    : {
        q: "Can I buy or sell a car, or get a loan or insurance here?",
        a: "Not yet. Those open after our launch. Until then you can book an inspection for a car you found anywhere.",
      },
];

export const DEFAULT_SERVICE: ServiceId = "PDI_NEW";
