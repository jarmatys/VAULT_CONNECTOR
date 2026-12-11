import { describe, expect, it } from "vitest";
import { createLinkErrorReader } from "./link-error.ts";

describe("reading a link error from the URL", () => {
  const read = createLinkErrorReader(["vault.link_expired", "vault.link_denied"] as const);

  it("answers one of the link's codes", () => {
    expect(read("vault.link_denied")).toBe("vault.link_denied");
  });

  it("ignores any other text, a repeated parameter and a missing one", () => {
    expect(read("<b>Your account is locked</b>")).toBeNull();
    expect(read(["vault.link_denied", "vault.link_expired"])).toBeNull();
    expect(read(undefined)).toBeNull();
    expect(read("")).toBeNull();
  });
});
