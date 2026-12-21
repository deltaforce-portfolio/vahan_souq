export type Role = "SUPER_ADMIN" | "ADMIN" | "DEALER" | "ENGINEER" | "CUSTOMER";

export interface SessionUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: Role;
  permissions: string[];
  totpEnabled: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Brand { id: string; name: string; slug: string }
export interface Model { id: string; name: string; slug: string; brandId: string }
export interface City { id: string; name: string; slug: string; state: string }
export interface BodyType { id: string; name: string; slug: string }

export interface CarCard {
  id: string;
  slug: string;
  title: string;
  year: number;
  fuelType: string;
  transmission: string;
  kmDriven: number | null;
  ownerCount: number | null;
  expectedPrice: number | null;
  isNegotiable: boolean;
  emiAvailable: boolean;
  isFeatured: boolean;
  isCertified: boolean;
  status: string;
  coverUrl: string | null;
  /** Transparent cut-out of the car, used on the home page stage. Optional: the API may not provide one. */
  cutoutUrl?: string | null;
  /** Paint name; optional because older API responses omit it on cards. */
  colour?: string | null;
  city: { name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string };
  model: { id: string; name: string; slug: string };
  variant: { id: string; name: string } | null;
  bodyType: { id: string; name: string } | null;
  dealer: { id: string; businessName: string; slug: string };
}

export interface CarDetail extends Omit<CarCard, "dealer" | "colour" | "cutoutUrl"> {
  cutoutUrl?: string | null;
  colour: string | null;
  rtoCode: string | null;
  insuranceValidUntil: string | null;
  description: string | null;
  gallery: { id: string; type: "photo" | "video"; mimeType: string; url: string }[];
  dealer: { id: string; businessName: string; slug: string; contactPhone: string | null; whatsappPhone: string | null; address: string | null; city: { name: string } | null };
  inspection: null | {
    id: string;
    code: string;
    overallRating: number | null;
    remarks: string | null;
    reviewedAt: string | null;
    hasReport: boolean;
    sections: { code: string; title: string; ok: number; attention: number; fail: number }[];
  };
}

export interface Testimonial { id: string; authorName: string; authorCity: string | null; body: string; rating: number }
