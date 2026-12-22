import { describe, expect, it } from "vitest";
import { finishProgress, getProgress, pageLabel, registerSkeleton, startProgress } from "@/lib/utils/nav-progress";

describe("pageLabel", () => {
  it("names the main pages", () => {
    expect(pageLabel("/")).toBe("Home");
    expect(pageLabel("/used-cars")).toBe("Used cars");
    expect(pageLabel("/used-cars/")).toBe("Used cars");
    expect(pageLabel("/marketplace")).toBe("Marketplace");
  });

  it("names city and car pages from the URL", () => {
    expect(pageLabel("/used-cars/chennai")).toBe("Used cars in Chennai");
    expect(pageLabel("/used-cars/navi-mumbai/")).toBe("Used cars in Navi Mumbai");
    expect(pageLabel("/used-cars/chennai/2020-hyundai-creta-sx-diesel-v3")).toBe("Car details");
  });

  it("falls back for unknown pages", () => {
    expect(pageLabel("/something-else")).toBe("Page");
  });
});

describe("progress store", () => {
  it("starts, restarts with a new id, and finishes", () => {
    const a = startProgress("http://x/used-cars", "Used cars");
    expect(getProgress()).toMatchObject({ id: a, active: true, label: "Used cars" });
    const b = startProgress("http://x/marketplace", "Marketplace");
    expect(b).toBe(a + 1);
    expect(getProgress()).toMatchObject({ id: b, href: "http://x/marketplace" });
    finishProgress();
    expect(getProgress().active).toBe(false);
  });

  it("skeleton registration is balanced and never goes negative", () => {
    const off1 = registerSkeleton();
    const off2 = registerSkeleton();
    expect(getProgress().skeletons).toBe(2);
    off1();
    off2();
    off2(); // double cleanup must not underflow
    expect(getProgress().skeletons).toBe(0);
  });
});
