/**
 * A dealer's new listing, as sent by the add-car wizard. Shared by the wizard and the API so both
 * validate the same way; the real backend must apply this schema again server-side.
 */
import { z } from "zod";
import "./zod-setup";
import { REG_RE } from "./service-request";

export const MIN_YEAR = 2000;
export const MAX_PHOTOS = 6;
export const MIN_PRICE = 50_000;
export const MAX_PRICE = 5_00_00_000;

const thisYear = () => new Date().getFullYear();
/**
 * Photos: data URLs from the wizard's in-browser resize (the demo has no upload server), uploaded https URLs,
 * or a site path for a photo the car already has (when editing). The API checks the latter belong to the car.
 */
const PHOTO_RE = /^(data:image\/(jpeg|png|webp);base64,|https:\/\/|\/(?!\/))/;

const num = (missing: string) => z.number({ error: (iss) => (iss.input == null ? missing : "Enter a number") });

export const vehicleSchema = z.object({
  // 1 · The car
  brandId: z.string().min(1, "Choose the make"),
  modelId: z.string().min(1, "Choose the model"),
  variantId: z.string().min(1, "Choose the variant"),
  year: num("Enter the year of registration").int().min(MIN_YEAR, `Only cars from ${MIN_YEAR} onwards`).refine((y) => y <= thisYear(), "The year can't be in the future"),
  registration: z
    .string()
    .transform((v) => v.toUpperCase().replace(/[\s-]/g, ""))
    .refine((v) => REG_RE.test(v), { error: (iss) => (iss.input === "" ? "Enter the registration number" : "Enter a number like TN 38 AB 1234") }),
  cityId: z.string().min(1, "Choose where the car is"),
  // 2 · Condition
  kmDriven: num("Enter the kilometres driven").int().min(0, "Can't be negative").max(9_99_999, "That's more than 9,99,999 km"),
  ownerCount: num("Choose the number of owners").int().min(1).max(5),
  colour: z.string().trim().min(2, "Enter the colour").max(40, "Keep it under 40 characters"),
  /** "YYYY-MM-DD" or "" when not known. */
  insuranceValidUntil: z.string().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date"),
  // 3 · Price
  expectedPrice: num("Enter the asking price").int().min(MIN_PRICE, "The price must be at least ₹50,000").max(MAX_PRICE, "The price must be under ₹5 crore"),
  isNegotiable: z.boolean(),
  emiAvailable: z.boolean(),
  // 4 · Photos (the first is the cover)
  photos: z.array(z.string().regex(PHOTO_RE, "Unsupported photo")).min(1, "Add at least one photo").max(MAX_PHOTOS, `Up to ${MAX_PHOTOS} photos`),
  // 5 · Description
  description: z.string().trim().max(2000, "Keep it under 2,000 characters"),
});

export type VehicleInput = z.input<typeof vehicleSchema>;
export type Vehicle = z.output<typeof vehicleSchema>;

/** Changes a live (or booked) car can take and stay live. Any other change sends it back for review. */
export const MINOR_EDIT_FIELDS: readonly (keyof VehicleInput)[] = ["expectedPrice", "isNegotiable", "emiAvailable", "description"];

/** The wizard's steps and the fields each one checks before moving on. */
export const VEHICLE_STEPS = [
  { key: "car", title: "Car", fields: ["brandId", "modelId", "variantId", "year", "registration", "cityId"] },
  { key: "condition", title: "Condition", fields: ["kmDriven", "ownerCount", "colour", "insuranceValidUntil"] },
  { key: "price", title: "Price", fields: ["expectedPrice", "isNegotiable", "emiAvailable"] },
  { key: "photos", title: "Photos", fields: ["photos"] },
  { key: "review", title: "Review", fields: ["description"] },
] as const satisfies readonly { key: string; title: string; fields: readonly (keyof VehicleInput)[] }[];
