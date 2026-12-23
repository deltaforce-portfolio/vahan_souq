import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SERVICES } from "@/lib/schemas/service-request";

/** The switch is read when a module loads, so each case loads the modules afresh. */
async function load(live: string | undefined) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_ALL_SERVICES_LIVE", live);
  const [launch, soon, sitemap, manifest, nav] = await Promise.all([
    import("@/lib/config/launch"),
    import("@/components/coming-soon/coming-soon"),
    import("@/app/sitemap"),
    import("@/app/manifest"),
    import("@/components/dashboard/nav"),
  ]);
  return { ...launch, ...soon, urls: sitemap.default().map((e) => new URL(e.url).pathname), shortcuts: manifest.default().shortcuts!.map((s) => s.url), nav };
}

const MARKET = /^\/(marketplace|used-cars|compare|sell|become-dealer|loans|insurance)(\/|$)/;
const Page = () => null;
const metadata = { title: "Live title" };

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://example.test"));
afterEach(() => vi.unstubAllEnvs());

describe("before launch", () => {
  it("is the default, and only an explicit 1 opens the other services", async () => {
    expect((await load(undefined)).ALL_SERVICES_LIVE).toBe(false);
    expect((await load("0")).ALL_SERVICES_LIVE).toBe(false);
    expect((await load("")).ALL_SERVICES_LIVE).toBe(false);
  });

  it("replaces the page and keeps it out of search results", async () => {
    const { untilLaunch, launchMetadata } = await load("0");
    expect(untilLaunch("buy", Page)).not.toBe(Page);
    expect(launchMetadata("sell", metadata)).toMatchObject({ title: "Sell your car: Coming Soon", robots: { index: false } });
  });

  it("doesn't send search engines, app shortcuts or customers to the closed pages", async () => {
    const { urls, shortcuts, nav } = await load("0");
    expect(urls.filter((u) => MARKET.test(u))).toEqual([]);
    expect(urls).toContain("/book");
    expect(shortcuts).toEqual(["/book"]);
    expect(nav.navFor("CUSTOMER").map((n) => n.href)).not.toContain("/dashboard/saved");
    expect(nav.navFor("DEALER").map((n) => n.href)).toContain("/dashboard/listings");
  });

  it("takes call-back requests for open services only", async () => {
    const { isServiceOpen } = await load("0");
    expect(SERVICES.map((s) => s.id).filter(isServiceOpen)).toEqual(["PDI_NEW", "PDI_USED"]);
  });
});

describe("after launch", () => {
  it("shows every page, link and service again", async () => {
    const { untilLaunch, launchMetadata, isServiceOpen, urls, shortcuts, nav } = await load("1");
    expect(untilLaunch("buy", Page)).toBe(Page);
    expect(launchMetadata("buy", metadata)).toBe(metadata);
    expect(SERVICES.every((s) => isServiceOpen(s.id))).toBe(true);
    expect(urls).toEqual(expect.arrayContaining(["/marketplace", "/used-cars", "/sell", "/become-dealer", "/loans", "/insurance"]));
    expect(shortcuts).toContain("/used-cars");
    expect(nav.navFor("CUSTOMER").map((n) => n.href)).toContain("/dashboard/saved");
  });
});
