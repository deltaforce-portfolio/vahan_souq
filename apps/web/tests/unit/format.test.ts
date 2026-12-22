import { describe, expect, it } from "vitest";
import { carHref, emi, formatKm, formatPriceShort, ownerLabel, titleCase } from "@/lib/utils/format";

describe("formatPriceShort", () => {
  it("shows lakh and crore in Indian units, trimming trailing zeros", () => {
    expect(formatPriceShort(585000)).toBe("₹5.85 Lakh");
    expect(formatPriceShort(1000000)).toBe("₹10 Lakh");
    expect(formatPriceShort(12000000)).toBe("₹1.2 Cr");
  });

  it("falls back to a full rupee amount below one lakh", () => {
    expect(formatPriceShort(85000)).toBe("₹85,000");
  });

  it("handles a missing price", () => {
    expect(formatPriceShort(null)).toBe("Price on request");
    expect(formatPriceShort(undefined)).toBe("Price on request");
  });
});

describe("emi", () => {
  it("matches the reducing-balance formula for a known loan", () => {
    // ₹5,00,000 at 10% for 60 months ≈ ₹10,624 a month
    expect(Math.round(emi(500000, 10, 60))).toBe(10624);
  });

  it("splits the principal evenly at 0% interest", () => {
    expect(emi(120000, 0, 12)).toBe(10000);
  });
});

describe("small formatters", () => {
  it("formats kilometres with Indian grouping", () => {
    expect(formatKm(125000)).toBe("1,25,000 km");
    expect(formatKm(null)).toBe("—");
  });

  it("labels owners", () => {
    expect(ownerLabel(1)).toBe("1st owner");
    expect(ownerLabel(3)).toBe("3rd owner");
    expect(ownerLabel(5)).toBe("5th owner");
    expect(ownerLabel(0)).toBe("—");
  });

  it("keeps acronyms upper case", () => {
    expect(titleCase("PETROL")).toBe("Petrol");
    expect(titleCase("CNG")).toBe("CNG");
  });

  it("builds car URLs, defaulting the city", () => {
    expect(carHref({ slug: "swift-2021", city: { slug: "chennai" } })).toBe("/used-cars/chennai/swift-2021");
    expect(carHref({ slug: "swift-2021", city: null })).toBe("/used-cars/india/swift-2021");
  });
});
