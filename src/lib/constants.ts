export const BUDGETS = [
  { label: "Under ₹3 Lakh", max: 300000 },
  { label: "₹3 – 5 Lakh", min: 300000, max: 500000 },
  { label: "₹5 – 8 Lakh", min: 500000, max: 800000 },
  { label: "₹8 – 12 Lakh", min: 800000, max: 1200000 },
  { label: "₹12 – 20 Lakh", min: 1200000, max: 2000000 },
  { label: "Above ₹20 Lakh", min: 2000000 },
] as const;

export const FUELS = ["PETROL", "DIESEL", "CNG", "LPG", "ELECTRIC", "HYBRID"] as const;
export const TRANSMISSIONS = ["MANUAL", "AUTOMATIC", "AMT", "CVT", "DCT"] as const;
export const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "km_asc", label: "KM: low to high" },
  { value: "year_desc", label: "Year: newest" },
] as const;
