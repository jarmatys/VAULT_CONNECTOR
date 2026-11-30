// The end-to-end encrypted vault's key form: a key derivation that fails comes back as a value (never an unhandled
// rejection) and the form says so with an alert; a fresh form shows no alert.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { en } from "../../messages/en.ts";
import { deriveKeyHex, KeyDerivationAlert, SyncVaultKeyForm } from "./SyncVaultKeyForm.tsx";

function neverCalled(): Promise<never> {
  throw new Error("the action is not called in these tests");
}

describe("deriveKeyHex", () => {
  it("returns the derived key as lowercase hex", async () => {
    const derive = (): Promise<Uint8Array> => Promise.resolve(new Uint8Array([0, 15, 171, 255]));
    expect(await deriveKeyHex("password", "salt", derive)).toEqual({ ok: true, keyHex: "000fabff" });
  });

  it("passes the password and the salt to the derivation", async () => {
    const seen: string[] = [];
    const derive = (password: string, salt: string): Promise<Uint8Array> => {
      seen.push(password, salt);
      return Promise.resolve(new Uint8Array([1]));
    };
    await deriveKeyHex("correct horse", "vault-salt", derive);
    expect(seen).toEqual(["correct horse", "vault-salt"]);
  });

  it("returns a failure instead of rejecting when the derivation fails", async () => {
    const cause = new Error("scrypt is not available");
    const derive = (): Promise<Uint8Array> => Promise.reject(cause);
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      expect(await deriveKeyHex("password", "salt", derive)).toEqual({ ok: false });
      expect(logged.mock.calls).toEqual([["Deriving the vault key failed", cause]]);
    } finally {
      logged.mockRestore();
    }
  });
});

describe("KeyDerivationAlert", () => {
  it("announces the failure as an alert with the dictionary's text", () => {
    const html = renderToStaticMarkup(<KeyDerivationAlert />);
    expect(html).toContain('role="alert"');
    expect(html).toContain('data-testid="sync-e2ee-error"');
    expect(html).toContain(en.headlessSync.derivingFailed.replaceAll("'", "&#x27;"));
  });
});

describe("SyncVaultKeyForm", () => {
  it("shows no alert before a key is derived", () => {
    const html = renderToStaticMarkup(<SyncVaultKeyForm action={neverCalled} vaultId="vault-1" salt="salt" />);
    expect(html).toContain('data-testid="sync-e2ee-form"');
    expect(html).not.toContain('role="alert"');
  });
});
