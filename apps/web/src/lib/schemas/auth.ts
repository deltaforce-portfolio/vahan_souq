/** Validation shared by the auth screens and the demo API, so both apply the same rules. */
import { z } from "zod";
import "./zod-setup";

export const PASSWORD_RULE = "At least 8 characters, with letters and numbers";
export const passwordSchema = z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,128}$/, PASSWORD_RULE);

/** A 10-digit Indian mobile number, as typed (no +91). */
export const mobileSchema = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");

export const personNameSchema = (what: string) =>
  z.string().trim().min(1, `Enter your ${what}`).max(50, `Keep your ${what} under 50 characters`).regex(/^\p{L}[\p{L} .'-]*$/u, `Use letters only in your ${what}`);

/** Any typed form of an Indian mobile ("98765 43210", "+91 98765-43210") → "+919876543210", or null if it isn't one. */
export function toE164(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 10 ? d : null;
  return ten && /^[6-9]/.test(ten) ? `+91${ten}` : null;
}

/** "+919876543210" → "+91******3210": how the API and UI show a number that isn't the reader's own input. */
export const maskPhone = (e164: string) => `${e164.slice(0, 3)}******${e164.slice(-4)}`;

const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Dealer self-registration. No password here: the account is activated from the emailed link. */
export const dealerApplicationSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: mobileSchema,
  email: z.email("Enter a valid email"),
  businessName: z.string().trim().min(2, "Enter your showroom name").max(120),
  gstNumber: z.union([z.literal(""), z.string().regex(GSTIN, "Enter a valid 15-character GSTIN")]),
  cityId: z.string().min(1, "Choose your city"),
  address: z.string().max(500),
});
export type DealerApplication = z.infer<typeof dealerApplicationSchema>;

/** Roles an admin can invite from the dashboard. Dealers join through their own application. */
export const INVITABLE_ROLES = ["ADMIN", "ENGINEER"] as const;
export const staffInviteSchema = z.object({
  name: z.string().trim().min(2, "Enter their name").max(80),
  email: z.email("Enter a valid email"),
  phone: mobileSchema,
  role: z.enum(INVITABLE_ROLES),
});
export type StaffInvite = z.infer<typeof staffInviteSchema>;
