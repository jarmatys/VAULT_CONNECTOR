import { describe, expect, it } from "vitest";
import { createAccountCipher } from "./account-cipher.ts";

const SECRET = "a-key-secret-of-at-least-thirty-two-characters";
const ALICE = "00000000-0000-4000-8000-00000000000a";
const BOB = "00000000-0000-4000-8000-00000000000b";

/** Accented text, written with escapes so the source stays English. */
const ACCENTED = "Za\u017c\u00f3\u0142\u0107 g\u0119\u015bl\u0105 ja\u017a\u0144";

const encode = (text: string) => new TextEncoder().encode(text);
const decode = (bytes: Uint8Array | null) => (bytes === null ? null : new TextDecoder().decode(bytes));

describe("createAccountCipher", () => {
  const alice = createAccountCipher(SECRET, ALICE);

  it("seals a note so the stored bytes hold none of its text, and opens it again", () => {
    const sealed = alice.sealNote("Work/Acme.md", encode("Weekly call with the client"));
    expect(Buffer.from(sealed).toString("latin1")).not.toContain("client");
    expect(decode(alice.openNote("Work/Acme.md", sealed))).toBe("Weekly call with the client");
  });

  it("seals the same note differently every time", () => {
    const first = alice.sealNote("A.md", encode("same"));
    const second = alice.sealNote("A.md", encode("same"));
    expect(Buffer.from(first).equals(Buffer.from(second))).toBe(false);
  });

  it("does not open a note for another account, another path, another secret, a changed byte or plain text", () => {
    const sealed = alice.sealNote("A.md", encode("secret plans"));
    expect(createAccountCipher(SECRET, BOB).openNote("A.md", sealed)).toBeNull();
    expect(alice.openNote("B.md", sealed)).toBeNull();
    expect(createAccountCipher(`${SECRET}-rotated`, ALICE).openNote("A.md", sealed)).toBeNull();
    const changed = new Uint8Array(sealed);
    changed[changed.length - 1] = (changed[changed.length - 1] ?? 0) ^ 1;
    expect(alice.openNote("A.md", changed)).toBeNull();
    expect(alice.openNote("A.md", encode("secret plans"))).toBeNull();
    expect(alice.openNote("A.md", new Uint8Array())).toBeNull();
  });

  it("seals text for one field and opens it only there", () => {
    const sealed = alice.sealText("notes/title/A.md", ACCENTED);
    expect(sealed).toMatch(/^vce1\.[A-Za-z0-9_-]+$/);
    // The payload is random base64url, so a short substring can appear by chance; the whole plain text cannot.
    expect(sealed).not.toContain(ACCENTED);
    const payload = Buffer.from(sealed.slice("vce1.".length), "base64url");
    expect(payload.includes(Buffer.from(ACCENTED, "utf8"))).toBe(false);
    expect(alice.openText("notes/title/A.md", sealed)).toBe(ACCENTED);
    expect(alice.openText("notes/title/B.md", sealed)).toBeNull();
    expect(createAccountCipher(SECRET, BOB).openText("notes/title/A.md", sealed)).toBeNull();
    expect(alice.openText("notes/title/A.md", "Za\u017c\u00f3\u0142\u0107")).toBeNull();
    expect(alice.openText("notes/title/A.md", "vce1.AAAA")).toBeNull();
  });

  it("seals empty text", () => {
    expect(alice.openText("f", alice.sealText("f", ""))).toBe("");
  });

  it("turns every word into tokens of its two- to five-letter prefixes, as letters only", () => {
    const tokens = alice.toSearchTokens("Spotkanie z AI");
    // "spotkanie": sp, spo, spot, spotk; "z": none; "ai": ai.
    expect(tokens).toEqual(["sp", "spo", "spot", "spotk", "ai"].map((prefix) => alice.toQueryToken(prefix)));
    for (const token of tokens) expect(token).toMatch(/^[bcdfghjklmnpqrst]{10}$/);
  });

  it("folds accents and case before making tokens", () => {
    expect(alice.toSearchTokens("\u0141\u00f3d\u017a")).toEqual(alice.toSearchTokens("lodz"));
  });

  it("gives the same prefix the same token within an account and another one in another account", () => {
    expect(alice.toQueryToken("budge")).toBe(createAccountCipher(SECRET, ALICE).toQueryToken("budge"));
    expect(alice.toQueryToken("budge")).not.toBe(createAccountCipher(SECRET, BOB).toQueryToken("budge"));
    expect(alice.toQueryToken("budge")).not.toBe(alice.toQueryToken("budget"));
  });

  it("gives no tokens for text without a word of two letters", () => {
    expect(alice.toSearchTokens("")).toEqual([]);
    expect(alice.toSearchTokens("a - b")).toEqual([]);
  });
});
