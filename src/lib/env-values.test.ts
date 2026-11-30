import { describe, expect, it } from "vitest";
import { isHttpUrl, readNonEmpty } from "./env-values.ts";

describe("readNonEmpty", () => {
  it("answers the trimmed value", () => {
    expect(readNonEmpty("  key  ")).toBe("key");
  });

  it("answers undefined for a missing or blank value", () => {
    expect(readNonEmpty(undefined)).toBeUndefined();
    expect(readNonEmpty("")).toBeUndefined();
    expect(readNonEmpty("   ")).toBeUndefined();
  });
});

describe("isHttpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(isHttpUrl("https://storage.example.test")).toBe(true);
    expect(isHttpUrl("http://127.0.0.1:9000")).toBe(true);
  });

  it("refuses other schemes and text that is not a URL", () => {
    expect(isHttpUrl("ftp://storage.example.test")).toBe(false);
    expect(isHttpUrl("storage.example.test")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });
});
