import { describe, expect, it } from "vitest";
import nextConfig from "./next.config.ts";

async function readRules() {
  return (await nextConfig.headers?.()) ?? [];
}

describe("next.config headers", () => {
  it("send the security headers on every path, first, so a narrower rule can only add to them", async () => {
    const rules = await readRules();
    expect(rules[0]?.source).toBe("/:path*");
    expect(rules[0]?.headers.map((header) => header.key)).toEqual([
      "Content-Security-Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
    ]);
  });

  it("forbid every other site from framing any page, the OAuth consent page included", async () => {
    const rules = await readRules();
    const headers = rules[0]?.headers ?? [];
    expect(headers.find((header) => header.key === "Content-Security-Policy")?.value).toContain("frame-ancestors 'none'");
    expect(headers.find((header) => header.key === "X-Frame-Options")?.value).toBe("DENY");
    // No later rule replaces the policy on the consent page with a weaker one.
    const later = rules.slice(1).filter((rule) => rule.headers.some((header) => header.key === "Content-Security-Policy" || header.key === "X-Frame-Options"));
    expect(later).toEqual([]);
  });

  it("allow no script from another origin and no eval outside development", async () => {
    const policy = (await readRules())[0]?.headers.find((header) => header.key === "Content-Security-Policy")?.value ?? "";
    expect(policy).toContain("script-src 'self' 'unsafe-inline';");
    expect(policy).not.toContain("unsafe-eval");
    expect(policy).toContain("object-src 'none'");
  });

  it("keep the home page's Link header for agents", async () => {
    const rules = await readRules();
    expect(rules.some((rule) => rule.source === "/" && rule.headers.some((header) => header.key === "Link"))).toBe(true);
  });
});
