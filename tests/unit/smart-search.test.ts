import { describe, expect, it } from "vitest";
import { parseQuery } from "@/lib/utils/smart-search";
import { BODY_TYPES, BRANDS, CITIES } from "@/lib/mock/data";

const ctx = { brands: BRANDS, cities: CITIES, bodyTypes: BODY_TYPES };
const id = <T extends { slug: string; id: string }>(list: T[], slug: string) => list.find((x) => x.slug === slug)!.id;

describe("parseQuery", () => {
  it("reads transmission, body type, budget and city from a plain request", () => {
    const f = parseQuery("automatic SUV under 15 lakh in Chennai", ctx);
    expect(f.transmissions).toBe("AUTOMATIC,AMT,CVT,DCT");
    expect(f.bodyTypeId).toBe(id(BODY_TYPES, "suv"));
    expect(f.maxPrice).toBe("1500000");
    expect(f.citySlug).toBe("chennai");
    expect(f.q).toBeUndefined();
  });

  it("does not read a kilometre limit as a price", () => {
    const f = parseQuery("swift under 40k km", ctx);
    expect(f.maxKm).toBe("40000");
    expect(f.maxPrice).toBeUndefined();
  });

  it("reads a price range and a model year", () => {
    const f = parseQuery("between 5 and 8 lakh after 2020", ctx);
    expect(f.minPrice).toBe("500000");
    expect(f.maxPrice).toBe("800000");
    expect(f.minYear).toBe("2020");
  });

  it("understands crore and plain-number budgets", () => {
    expect(parseQuery("under 1.2 crore", ctx).maxPrice).toBe("12000000");
    expect(parseQuery("under 8", ctx).maxPrice).toBe("800000");
  });

  it("maps brand and city aliases", () => {
    const f = parseQuery("maruti diesel in bangalore", ctx);
    expect(f.brandIds).toBe(id(BRANDS, "maruti-suzuki"));
    expect(f.fuelTypes).toBe("DIESEL");
    expect(f.citySlug).toBe("bengaluru");
  });

  it("prefers compact SUV over SUV", () => {
    expect(parseQuery("compact suv", ctx).bodyTypeId).toBe(id(BODY_TYPES, "compact-suv"));
  });

  it("sets certified and sort hints", () => {
    const f = parseQuery("cheapest certified hatchback", ctx);
    expect(f.certified).toBe("true");
    expect(f.sort).toBe("price_asc");
  });

  it("keeps unknown words as free text", () => {
    expect(parseQuery("sunroof", ctx).q).toBe("sunroof");
  });
});
