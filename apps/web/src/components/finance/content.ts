/**
 * Copy for the /loans and /insurance pages.
 * Same rule as the landing page: only what the platform actually offers (eligibility check, one-time document
 * upload, live status; quotes and payment links on the dashboard). No invented rates, premiums, partner names,
 * stats or reviews. General facts about car loans and Indian motor insurance are fine; anything that depends on
 * the lender or insurer says so.
 */
import type { ServiceId } from "@/lib/schemas/service-request";

export interface Step { code: string; title: string; body: string }
export interface Faq { q: string; a: string }
export interface DocGroup { title: string; note?: string; items: string[] }

/* ───────────────────────── loans ───────────────────────── */

export const LOAN_SERVICES: readonly ServiceId[] = ["LOAN_USED", "LOAN_NEW"];

export const LOAN_POINTS = [
  "New and used cars",
  "Eligibility check before any paperwork",
  "Upload your documents once",
  "Follow the application live on your dashboard",
];

export const LOAN_STEPS: Step[] = [
  { code: "REQUESTED", title: "Send the job card", body: "Tell us if the car is new or used. We call you back to understand what you need." },
  { code: "ELIGIBLE", title: "Eligibility check", body: "We look at what you are likely to qualify for before you collect a single document." },
  { code: "DOCUMENTS", title: "Upload once", body: "Add your documents one time from your dashboard. No repeated photocopies." },
  { code: "IN REVIEW", title: "Track it live", body: "See the application status on your dashboard as it moves." },
  { code: "DECISION", title: "The lender decides", body: "You see the offer, rate and fees before you accept anything." },
];

export const LOAN_DOCS: DocGroup[] = [
  {
    title: "About you",
    items: ["PAN card", "Aadhaar or another address proof", "Income proof: salary slips, or ITR if self-employed", "Recent bank statements", "Passport-size photograph"],
  },
  { title: "New car", items: ["Proforma invoice from the showroom", "Booking receipt, if you have paid a booking amount"] },
  { title: "Used car", items: ["Copy of the RC", "Current insurance policy", "The 260-point PDI report, so you know what you are paying for"] },
];

export const LOAN_CHECKS: { title: string; body: string }[] = [
  { title: "Total cost, not just the EMI", body: "A longer tenure lowers the EMI but raises the interest you pay overall. The calculator above shows both." },
  { title: "Processing and documentation fees", body: "Ask for every one-time charge in writing, next to the interest rate." },
  { title: "Prepayment and foreclosure charges", body: "Check what it costs to pay extra, or to close the loan early, before you sign." },
  { title: "Insurance bundled with the loan", body: "You can compare that policy with others. Our insurance desk can quote one for you." },
];

export const LOAN_FAQS: Faq[] = [
  { q: "Is the EMI on this page a loan offer?", a: "No. It is an estimate from the price, down payment, rate and tenure you choose. The lender sets the actual rate and amount after checking your eligibility and documents." },
  { q: "Can I get a loan for a used car?", a: "Yes. You can request a loan for a new or a used car. Choose the one you need on the job card and we call you back." },
  { q: "Which documents will I need?", a: "Usually PAN, address proof, income proof and recent bank statements, plus the invoice for a new car or the RC and insurance for a used one. The lender decides the final list." },
  { q: "How do I know where my application is?", a: "Once you have uploaded your documents, the status of the application shows on your dashboard and updates as it moves." },
  { q: "Can I get the car inspected before I take the loan?", a: "Yes. Book a 260-point PDI for the same car. For a used car, the report also tells you whether the price is fair before you borrow against it." },
];

/* ───────────────────────── insurance ───────────────────────── */

export const INSURANCE_SERVICES: readonly ServiceId[] = ["INSURANCE_RENEWAL", "INSURANCE_NEW"];

export const INSURANCE_POINTS = ["New policy or renewal", "Quotes delivered to your dashboard", "Pay through a secure payment link", "Help choosing cover and add-ons"];

/** Rows of the cover matrix. Each value says whether the policy type covers it. */
export const COVER_ROWS: { label: string; detail: string; tp: boolean; comp: boolean; od: boolean }[] = [
  { label: "Injury or death of other people", detail: "Third-party liability", tp: true, comp: true, od: false },
  { label: "Damage to other people's property", detail: "Third-party liability", tp: true, comp: true, od: false },
  { label: "Accident damage to your car", detail: "Own damage", tp: false, comp: true, od: true },
  { label: "Theft of your car", detail: "Own damage", tp: false, comp: true, od: true },
  { label: "Fire, flood and natural calamities", detail: "Own damage", tp: false, comp: true, od: true },
  { label: "Add-ons such as zero depreciation", detail: "Optional extras", tp: false, comp: true, od: true },
];

export const COVER_TYPES = [
  { key: "tp", code: "TP", title: "Third-party", note: "The legal minimum to drive in India. Does not pay for your own car." },
  { key: "comp", code: "COMP", title: "Comprehensive", note: "Third-party and own damage in one policy. The usual choice." },
  { key: "od", code: "SAOD", title: "Standalone own damage", note: "Only if you already hold a valid third-party policy, as many new cars do." },
] as const;

export const ADD_ONS: { title: string; body: string }[] = [
  { title: "Zero depreciation", body: "Claims pay for replaced parts without deducting depreciation." },
  { title: "Engine protection", body: "Covers engine damage from water or oil leaks, which basic cover excludes." },
  { title: "Return to invoice", body: "On theft or total loss, pays up to the car's invoice value, not just its current value." },
  { title: "Roadside assistance", body: "Towing, flat tyre, battery jump-start and fuel delivery when you are stuck." },
  { title: "Consumables", body: "Pays for oil, coolant, nuts, bolts and similar items used in a repair." },
  { title: "NCB protection", body: "Keeps your no-claim bonus even after a claim, within the insurer's limits." },
  { title: "Key replacement", body: "Covers lost or stolen keys and, where needed, the locks." },
  { title: "Tyre protection", body: "Covers tyre damage that a standard policy does not." },
];

export const INSURANCE_STEPS: Step[] = [
  { code: "REQUESTED", title: "Send the job card", body: "New policy or renewal, with the number plate if the car has one." },
  { code: "DETAILS", title: "We call you", body: "We confirm the car, your previous policy and the cover you want." },
  { code: "QUOTES", title: "Quotes on your dashboard", body: "Compare the options side by side, with add-ons priced separately." },
  { code: "PAID", title: "Pay by link", body: "Pay through the secure payment link. The insurer issues your policy." },
];

export const INSURANCE_DOCS: DocGroup[] = [
  { title: "Renewal", items: ["RC of the car", "Your current or last policy", "Details of any claim made this year"] },
  { title: "New policy", items: ["Invoice, or the RC if the car is registered", "KYC: PAN or Aadhaar"] },
  { title: "Bought a used car?", note: "Transfer the existing policy to your name soon after the RC transfer.", items: ["New RC in your name", "Sale documents from the seller", "The seller's current policy"] },
];

export const INSURANCE_FAQS: Faq[] = [
  { q: "Is third-party insurance enough?", a: "It is the legal minimum, and it covers the harm you cause to other people and their property. It pays nothing toward repairing or replacing your own car. Comprehensive cover adds that." },
  { q: "What is a no-claim bonus (NCB)?", a: "A discount on the own-damage part of the premium for every claim-free year. It belongs to you, not the car, so it moves with you to a new insurer or a new car when you renew." },
  { q: "My policy has expired. Can I still renew?", a: "Yes, send the job card. Driving without a valid policy is not allowed, and after a lapse the insurer may want to inspect the car before cover starts. The NCB can also lapse if you wait too long." },
  { q: "Where do the quotes arrive?", a: "On your dashboard, with the add-ons priced separately and a payment link for the one you choose." },
  { q: "I'm buying a used car. What happens to its insurance?", a: "The existing policy has to be transferred to your name after the RC transfer. We can help you do that, or quote a fresh policy if that works out better." },
];
