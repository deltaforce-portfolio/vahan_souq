/**
 * "Request a call back" from the landing page: one lead type for every service (PDI, IQ Certification,
 * selling, loans, insurance). Shared by the form and the API so both validate the same way;
 * the real backend must apply this schema again server-side.
 */
import { z } from "zod";
import "./zod-setup";

export const SERVICES = [
  { id: "PDI_NEW", label: "PDI for a new car" },
  { id: "PDI_USED", label: "PDI for a used car" },
  { id: "IQ_CERTIFICATION", label: "IQ Certification (₹1,299 + GST)" },
  { id: "SELL_CAR", label: "Sell my car" },
  { id: "LOAN_NEW", label: "New car loan" },
  { id: "LOAN_USED", label: "Used car loan" },
  { id: "INSURANCE_NEW", label: "New insurance policy" },
  { id: "INSURANCE_RENEWAL", label: "Insurance renewal" },
] as const;

export type ServiceId = (typeof SERVICES)[number]["id"];
const SERVICE_IDS = SERVICES.map((s) => s.id) as [ServiceId, ...ServiceId[]];

/** Indian registration numbers: state + RTO + series + number, or the BH (Bharat) series. */
export const REG_RE = /^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{1,4}|\d{2}BH\d{4}[A-Z]{1,2})$/;

/** "TN38AB1234" -> "TN 38 AB 1234" for display. */
export function formatRegistration(v: string): string {
  const s = v.toUpperCase().replace(/[\s-]/g, "");
  const bh = s.match(/^(\d{2})(BH)(\d{4})([A-Z]{1,2})$/);
  if (bh) return bh.slice(1).join(" ");
  const m = s.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/);
  return m ? m.slice(1).filter(Boolean).join(" ") : s;
}

export const serviceRequestSchema = z.object({
  service: z.enum(SERVICE_IDS, { error: "Choose a service" }),
  name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^(\+91)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode"),
  /** Optional; normalised to "TN38AB1234" (or "22BH1234AA" for BH series). */
  registration: z
    .string()
    .optional()
    .transform((v) => (v ?? "").toUpperCase().replace(/[\s-]/g, ""))
    .refine((v) => v === "" || REG_RE.test(v), "Enter a number like TN 38 AB 1234"),
});

export type ServiceRequestInput = z.input<typeof serviceRequestSchema>;
export type ServiceRequest = z.output<typeof serviceRequestSchema>;

export function isServiceId(v: string | null | undefined): v is ServiceId {
  return !!v && (SERVICE_IDS as string[]).includes(v);
}
