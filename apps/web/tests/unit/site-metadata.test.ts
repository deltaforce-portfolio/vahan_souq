import { describe, expect, it } from "vitest";
import { openGraph, SHARE_IMAGE, SITE_NAME } from "@/lib/config/site";

describe("openGraph", () => {
  it("always carries the site name and share image, which Next.js drops when a page sets its own openGraph", () => {
    expect(openGraph("/sell")).toMatchObject({ url: "/sell", siteName: SITE_NAME, type: "website", images: [SHARE_IMAGE] });
  });

  it("lets a page use its own title and image", () => {
    const images = [{ url: "https://example.test/car.webp" }];
    expect(openGraph("/used-cars/x", { title: "A car", images })).toMatchObject({ title: "A car", images, siteName: SITE_NAME });
  });
});
