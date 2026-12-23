import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "@/lib/config/security-headers";

const value = (key: string, options?: Parameters<typeof securityHeaders>[0]) => securityHeaders(options).find((h) => h.key === key)?.value;

describe("security headers", () => {
  it("blocks framing, plugins and other origins", () => {
    const csp = contentSecurityPolicy();
    for (const rule of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) expect(csp).toContain(rule);
    expect(csp).not.toMatch(/https?:|\*/);
    expect(value("X-Content-Type-Options")).toBe("nosniff");
    expect(value("X-Frame-Options")).toBe("DENY");
  });

  it("allows eval and websockets in development only", () => {
    expect(contentSecurityPolicy({ dev: true })).toMatch(/'unsafe-eval'.*ws:/);
    expect(contentSecurityPolicy()).not.toMatch(/unsafe-eval|ws:/);
  });

  it("forces https only when the site is served on it", () => {
    expect(value("Strict-Transport-Security")).toBeUndefined();
    expect(contentSecurityPolicy()).not.toContain("upgrade-insecure-requests");
    expect(value("Strict-Transport-Security", { https: true })).toContain("max-age=31536000");
    expect(contentSecurityPolicy({ https: true })).toContain("upgrade-insecure-requests");
  });
});
