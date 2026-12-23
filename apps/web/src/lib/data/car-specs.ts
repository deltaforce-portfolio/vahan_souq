/**
 * Typical specifications and features per model/trim, used by the car page, the compare page and
 * the estimators. These are approximate public figures for the model (not read from the specific car)
 * and the UI says so. When the backend provides per-listing specs, prefer those.
 */
export interface ModelSpecs {
  engine: string;
  power: string;
  torque: string;
  /** Claimed figure as shown to buyers, e.g. "23.2 km/l". */
  economy: string;
  /** Real-world km per unit (litre / kg / kWh) for running-cost estimates. */
  kmPerUnit: number;
  seats: number;
  boot: string;
  airbags: number;
  tank: string;
  /** Approximate ex-showroom price when new, in rupees. */
  newPrice: number;
  features: string[];
}

export const FEATURES = [
  "Touchscreen infotainment",
  "Android Auto & Apple CarPlay",
  "Rear parking camera",
  "360° camera",
  "Sunroof",
  "Cruise control",
  "Automatic climate control",
  "Keyless entry & push start",
  "Alloy wheels",
  "LED headlamps",
  "Ventilated front seats",
  "Wireless charging",
  "ABS with EBD",
  "ISOFIX child seat mounts",
  "Connected car tech",
  "Hill hold assist",
] as const;

const L = 1e5;
const base = ["ABS with EBD", "ISOFIX child seat mounts"];

const SPECS: Record<string, ModelSpecs> = {
  swift: { engine: "1197 cc petrol", power: "89 bhp", torque: "113 Nm", economy: "23.2 km/l", kmPerUnit: 17, seats: 5, boot: "268 L", airbags: 2, tank: "37 L", newPrice: 6.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Keyless entry & push start"] },
  baleno: { engine: "1197 cc petrol", power: "89 bhp", torque: "113 Nm", economy: "22.9 km/l", kmPerUnit: 16, seats: 5, boot: "318 L", airbags: 6, tank: "37 L", newPrice: 9.3 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "360° camera", "Rear parking camera", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Connected car tech", "Hill hold assist"] },
  glanza: { engine: "1197 cc petrol", power: "82 bhp", torque: "113 Nm", economy: "21.0 km/l", kmPerUnit: 16, seats: 5, boot: "339 L", airbags: 2, tank: "37 L", newPrice: 7 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Keyless entry & push start"] },
  ertiga: { engine: "1462 cc petrol + CNG", power: "87 bhp (CNG)", torque: "121 Nm", economy: "26.1 km/kg", kmPerUnit: 22, seats: 7, boot: "209 L", airbags: 2, tank: "60 L (CNG)", newPrice: 10 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Hill hold assist"] },
  brezza: { engine: "1462 cc petrol", power: "102 bhp", torque: "137 Nm", economy: "19.8 km/l", kmPerUnit: 14, seats: 5, boot: "328 L", airbags: 2, tank: "48 L", newPrice: 11 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "Cruise control", "Hill hold assist"] },
  i20: { engine: "998 cc turbo petrol", power: "118 bhp", torque: "172 Nm", economy: "20.3 km/l", kmPerUnit: 14, seats: 5, boot: "311 L", airbags: 6, tank: "37 L", newPrice: 11.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Wireless charging", "Connected car tech", "Cruise control", "Hill hold assist"] },
  creta: { engine: "1493 cc diesel", power: "113 bhp", torque: "250 Nm", economy: "21.4 km/l", kmPerUnit: 16, seats: 5, boot: "433 L", airbags: 6, tank: "50 L", newPrice: 15 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Wireless charging", "Connected car tech", "Cruise control", "Hill hold assist"] },
  verna: { engine: "1482 cc turbo petrol", power: "158 bhp", torque: "253 Nm", economy: "20.6 km/l", kmPerUnit: 13, seats: 5, boot: "528 L", airbags: 6, tank: "45 L", newPrice: 16 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Ventilated front seats", "Wireless charging", "Connected car tech", "Cruise control", "Hill hold assist"] },
  nexon: { engine: "1199 cc turbo petrol", power: "118 bhp", torque: "170 Nm", economy: "17.3 km/l", kmPerUnit: 13, seats: 5, boot: "350 L", airbags: 2, tank: "44 L", newPrice: 10.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "Connected car tech", "Cruise control", "Hill hold assist"] },
  "nexon-ev": { engine: "40.5 kWh battery", power: "141 bhp", torque: "250 Nm", economy: "437 km range (claimed)", kmPerUnit: 7, seats: 5, boot: "350 L", airbags: 2, tank: "—", newPrice: 18 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Ventilated front seats", "Wireless charging", "Connected car tech", "Cruise control", "Hill hold assist"] },
  punch: { engine: "1199 cc petrol", power: "86 bhp", torque: "113 Nm", economy: "18.8 km/l", kmPerUnit: 14, seats: 5, boot: "366 L", airbags: 2, tank: "37 L", newPrice: 9.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "Cruise control"] },
  xuv700: { engine: "2184 cc diesel", power: "182 bhp", torque: "450 Nm", economy: "16.0 km/l", kmPerUnit: 12, seats: 7, boot: "240 L (all rows up)", airbags: 7, tank: "60 L", newPrice: 23.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "360° camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Wireless charging", "Connected car tech", "Cruise control", "Hill hold assist"] },
  thar: { engine: "2184 cc diesel", power: "130 bhp", torque: "300 Nm", economy: "15.2 km/l", kmPerUnit: 11, seats: 4, boot: "Small (rear seats up)", airbags: 2, tank: "57 L", newPrice: 15.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Cruise control", "Alloy wheels", "Hill hold assist"] },
  city: { engine: "1498 cc petrol", power: "119 bhp", torque: "145 Nm", economy: "18.4 km/l", kmPerUnit: 14, seats: 5, boot: "506 L", airbags: 6, tank: "40 L", newPrice: 15 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Connected car tech", "Cruise control", "Hill hold assist"] },
  "city-hybrid": { engine: "1498 cc petrol hybrid", power: "124 bhp (combined)", torque: "253 Nm", economy: "27.1 km/l", kmPerUnit: 21, seats: 5, boot: "410 L", airbags: 6, tank: "40 L", newPrice: 19.9 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Connected car tech", "Cruise control", "Hill hold assist", "Wireless charging"] },
  "innova-crysta": { engine: "2755 cc diesel", power: "172 bhp", torque: "360 Nm", economy: "12.0 km/l", kmPerUnit: 10, seats: 7, boot: "300 L", airbags: 7, tank: "55 L", newPrice: 23 * L, features: [...base, "Touchscreen infotainment", "Rear parking camera", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Cruise control", "Hill hold assist"] },
  seltos: { engine: "1497 cc petrol", power: "113 bhp", torque: "144 Nm", economy: "16.8 km/l", kmPerUnit: 12, seats: 5, boot: "433 L", airbags: 6, tank: "50 L", newPrice: 15.5 * L, features: [...base, "Touchscreen infotainment", "Android Auto & Apple CarPlay", "Rear parking camera", "Sunroof", "Automatic climate control", "Keyless entry & push start", "Alloy wheels", "LED headlamps", "Connected car tech", "Hill hold assist"] },
};

export function specsKey(car: { model: { slug: string }; fuelType: string }) {
  if (car.model.slug === "nexon" && car.fuelType === "ELECTRIC") return "nexon-ev";
  if (car.model.slug === "city" && car.fuelType === "HYBRID") return "city-hybrid";
  return car.model.slug;
}

export function getSpecs(car: { model: { slug: string }; fuelType: string }): ModelSpecs | null {
  return SPECS[specsKey(car)] ?? null;
}

/** Models a buyer can pick when valuing a car to exchange. */
export const EXCHANGE_MODELS = Object.entries(SPECS)
  .filter(([k]) => !k.includes("-ev") && !k.includes("hybrid"))
  .map(([k, s]) => ({ key: k, label: k.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).replace("I20", "i20").replace("Xuv700", "XUV700"), newPrice: s.newPrice }));

/** Running cost per unit of fuel, ₹ (approximate city averages). */
export const FUEL_PRICE: Record<string, { price: number; unit: string }> = {
  PETROL: { price: 103, unit: "litre" },
  DIESEL: { price: 90, unit: "litre" },
  CNG: { price: 80, unit: "kg" },
  ELECTRIC: { price: 8, unit: "kWh" },
  HYBRID: { price: 103, unit: "litre" },
  LPG: { price: 60, unit: "litre" },
};

const THIS_YEAR = 2026;

/**
 * Rough retail value of a used car: on-road price when new (ex-showroom + ~12%), less ~8% in the
 * first year and ~5% a year after, adjusted for distance (±2% per 10,000 km away from 10,000 km/year,
 * capped at ±10%) and ownership (−4% per extra owner). A demo formula, not a valuation.
 */
export function estimateValue(newPrice: number, year: number, km: number, owners = 1) {
  const age = Math.max(0, THIS_YEAR - year);
  let v = newPrice * 1.12 * (age >= 1 ? 0.92 * 0.95 ** (age - 1) : 1);
  const kmDelta = (km - age * 10000) / 10000;
  v *= 1 - Math.max(-0.1, Math.min(0.1, kmDelta * 0.02));
  v *= 1 - 0.04 * Math.max(0, owners - 1);
  return Math.round(v / 1000) * 1000;
}

export type Verdict = "great" | "fair" | "high";
export function priceVerdict(price: number, estimate: number): { verdict: Verdict; diffPct: number } {
  const diffPct = Math.round(((price - estimate) / estimate) * 100);
  return { verdict: diffPct < -5 ? "great" : diffPct > 8 ? "high" : "fair", diffPct };
}
