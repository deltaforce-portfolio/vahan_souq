import { describe, expect, it } from "vitest";
import { formatRegistration, isServiceId, serviceRequestSchema } from "@/lib/schemas/service-request";

const valid = { service: "PDI_NEW", name: "Priya", phone: "98765 43210", pincode: "641004" };

describe("serviceRequestSchema", () => {
  it("accepts a valid request and strips spaces from the phone", () => {
    const r = serviceRequestSchema.parse(valid);
    expect(r.phone).toBe("9876543210");
  });

  it("accepts a +91 number", () => {
    expect(serviceRequestSchema.safeParse({ ...valid, phone: "+919876543210" }).success).toBe(true);
  });

  it.each([
    ["unknown service", { service: "FREE_CAR" }],
    ["short name", { name: "A" }],
    ["landline-style number", { phone: "0422123456" }],
    ["9-digit number", { phone: "987654321" }],
    ["pincode starting with 0", { pincode: "041004" }],
    ["5-digit pincode", { pincode: "64100" }],
  ])("rejects %s", (_label, patch) => {
    expect(serviceRequestSchema.safeParse({ ...valid, ...patch }).success).toBe(false);
  });
});

describe("isServiceId", () => {
  it("guards ?service= values from the URL", () => {
    expect(isServiceId("LOAN_USED")).toBe(true);
    expect(isServiceId("<script>")).toBe(false);
    expect(isServiceId(null)).toBe(false);
  });
});

describe("registration", () => {
  it("is optional", () => {
    expect(serviceRequestSchema.parse(valid).registration).toBe("");
  });

  it("normalises spacing and case", () => {
    expect(serviceRequestSchema.parse({ ...valid, registration: "tn 38-ab 1234" }).registration).toBe("TN38AB1234");
    expect(serviceRequestSchema.parse({ ...valid, registration: "22 BH 1234 AA" }).registration).toBe("22BH1234AA");
  });

  it("rejects text that is not a plate", () => {
    expect(serviceRequestSchema.safeParse({ ...valid, registration: "HELLO" }).success).toBe(false);
  });

  it("formats for display", () => {
    expect(formatRegistration("TN38AB1234")).toBe("TN 38 AB 1234");
    expect(formatRegistration("22BH1234AA")).toBe("22 BH 1234 AA");
  });
});
