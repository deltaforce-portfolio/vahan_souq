/**
 * Copy for the /sell page.
 * Same rule as the landing page: only what the platform actually offers. The only fixed price is the IQ
 * Certification fee; the listing fee is not quoted here. The price figures on the valuation slip come from a
 * rough formula and are always labelled as an estimate, never as an offer or a valuation.
 */
import type { DocGroup, Faq, Step } from "../finance/content";
import { CHECKPOINTS, IQ_FEE } from "../landing/content";
import type { ServiceId } from "@/lib/schemas/service-request";

export const SELL_SERVICES: readonly ServiceId[] = ["SELL_CAR", "IQ_CERTIFICATION"];

export const SELL_POINTS = [
  "A rough price range in seconds",
  `Optional IQ Certification, ${IQ_FEE} + GST`,
  "OTP-verified buyer enquiries",
  "Manage the listing from your dashboard",
];

export interface SellPath {
  code: string;
  title: string;
  lede: string;
  items: string[];
  price?: string;
  cta: { label: string; href: string };
}

export const SELL_PATHS: SellPath[] = [
  {
    code: "IQ",
    title: "Certify it first",
    lede: `A Vahan Souq engineer checks the car on ${CHECKPOINTS} points before a buyer ever sees it, so the questions are answered up front.`,
    items: [
      `${CHECKPOINTS}-point inspection with photos and a walkaround video`,
      "Our team reviews the report before it is approved",
      "The IQ CERTIFIED badge appears on your listing once the report is approved",
      "Buyers see the report attached to the listing",
    ],
    price: IQ_FEE,
    cta: { label: "Certify my car", href: "/sell?service=IQ_CERTIFICATION#book" },
  },
  {
    code: "MKT",
    title: "Sell it on the marketplace",
    lede: "Put the car in front of buyers on the Vahan Souq marketplace, alongside cars from used-car dealers.",
    items: [
      "One-time fee for a single listing",
      "Enter the details and upload photos yourself",
      "Buyers enquire through OTP-verified enquiries",
      "Manage enquiries from your dashboard, and close the listing once it is sold",
    ],
    cta: { label: "Sell my car", href: "/sell?service=SELL_CAR#book" },
  },
];

export const SELL_STEPS: Step[] = [
  { code: "REQUESTED", title: "Send the seller card", body: "Your name, number and pincode, with the registration number if you have it handy." },
  { code: "CALL BACK", title: "We call you", body: "We go over the car and the way you want to sell it." },
  { code: "INSPECTED", title: "IQ Certification, if you want it", body: `A ${CHECKPOINTS}-point inspection, then a quality review of the report by our team.` },
  { code: "LISTED", title: "On the marketplace", body: "Your listing goes live, with the IQ CERTIFIED badge if the report was approved." },
  { code: "SOLD", title: "Close the deal", body: "Talk to OTP-verified buyers, then close the listing when the car is sold." },
];

export const SELL_DOCS: DocGroup[] = [
  { title: "The car", items: ["RC (registration certificate)", "Current insurance policy", "Valid PUC certificate", "Both keys"] },
  { title: "History and you", items: ["Service records", "Your ID proof"] },
  {
    title: "If the car was financed",
    note: "The loan has to be closed and the hypothecation removed from the RC.",
    items: ["Loan NOC from the lender", "Form 35, signed by the lender"],
  },
];

export const SELL_FAQS: Faq[] = [
  {
    q: "Is the price on this page an offer for my car?",
    a: "No. It is a rough estimate from the model, year, kilometres and number of owners you choose. It does not see the car's condition, colour, variant or service history, and the final price is agreed between you and the buyer.",
  },
  {
    q: "Do I have to get my car IQ Certified to sell it?",
    a: `No, it is optional. Certification costs ${IQ_FEE} + GST per car. A ${CHECKPOINTS}-point inspection is done, our team reviews the report, and once it is approved the IQ CERTIFIED badge appears on your listing with the report attached.`,
  },
  {
    q: "How do buyers get in touch with me?",
    a: "Through OTP-verified enquiries on the marketplace. You see and manage them from your dashboard, and close the listing once the car is sold.",
  },
  {
    q: "Which documents will I need?",
    a: "Usually the RC, current insurance, a valid PUC certificate, service records, both keys and your ID proof. If the car was financed, you also need the loan NOC and Form 35 from the lender.",
  },
  {
    q: "I sell many cars. Is there a plan for dealers?",
    a: "Yes. Used-car dealers get a monthly or quarterly bulk-listing plan, CSV import and a lead manager. See the Become a dealer page.",
  },
];
