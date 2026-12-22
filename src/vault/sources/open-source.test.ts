// Opening a stored source says why it did not open, and logs that reason without the account, the location or a
// secret: an instance not set up for the kind, a sealed secret this keyring cannot open, a location refused now.
import { generateConnectionsKey } from "@softure-ai/connections/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HeadlessSyncSourceSettings, S3SourceSettings } from "../settings.ts";
import { sealHeadlessSyncCredentials } from "./headless-sync/headless-sync-credentials.ts";
import { createSourceOpener, type SourceOpenerSettings } from "./open-source.ts";
import { readSourceKeyring, sealS3Credentials, type SourceKeyring } from "./s3/s3-credentials.ts";
import type { StoredGithubSource, StoredHeadlessSyncSource, StoredS3Source } from "./store.ts";

const USER_ID = "00000000-0000-4000-8000-000000000001";
const SECRET_KEY = "fictional-secret-access-key";
const NOW = new Date("2026-12-11T12:00:00Z");
const BASE = { id: "source-1", userId: USER_ID, status: "connected", connectedAt: NOW, checkedAt: NOW, disconnectedAt: null } as const;

function createKeyring(id: string): SourceKeyring {
  const keyring = readSourceKeyring({ VAULT_SOURCE_KEYS: generateConnectionsKey(id) });
  if (keyring === null) throw new Error("no keyring");
  return keyring;
}

const sealingKeyring = createKeyring("first");

function createS3Source(endpoint = "https://s3.example.com/"): StoredS3Source {
  return {
    ...BASE,
    kind: "s3",
    endpoint,
    region: "auto",
    bucket: "notes",
    prefix: "",
    sealedCredentials: sealS3Credentials(sealingKeyring, USER_ID, { accessKeyId: "AKIAFICTIONAL", secretAccessKey: SECRET_KEY }),
  };
}

function createSyncSource(host: string): StoredHeadlessSyncSource {
  return {
    ...BASE,
    kind: "headless-sync",
    vaultId: "vault-1",
    vaultName: "Notes",
    host,
    salt: "salt",
    encryption: "standard",
    encryptionVersion: 3,
    sealedCredentials: sealHeadlessSyncCredentials(sealingKeyring, USER_ID, { token: "fictional-token", key: new Uint8Array(32) }),
  };
}

const GITHUB_SOURCE: StoredGithubSource = { ...BASE, kind: "github", installationId: 1, githubUserId: 1001, repositoryId: 2, repositoryFullName: "alice/notes", defaultBranch: "main" };

function createOpener(input: { readonly s3?: S3SourceSettings; readonly headlessSync?: HeadlessSyncSourceSettings } = {}) {
  const settings: SourceOpenerSettings = {
    github: { kind: "unconfigured" },
    dropbox: { kind: "unconfigured" },
    s3: input.s3 ?? { kind: "unconfigured" },
    headlessSync: input.headlessSync ?? { kind: "unconfigured" },
  };
  return createSourceOpener(settings);
}

let logged: string[];

beforeEach(() => {
  logged = [];
  for (const method of ["log", "info", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...parts: unknown[]) => {
      logged.push(parts.map((part) => (typeof part === "string" ? part : JSON.stringify(part))).join(" "));
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createSourceOpener", () => {
  it("opens a bucket whose key pair opens with this keyring", () => {
    const opened = createOpener({ s3: { kind: "configured", keyring: sealingKeyring, allowPrivateEndpoints: false } })(createS3Source());
    expect(opened.ok).toBe(true);
    expect(logged).toEqual([]);
  });

  it("answers unsupported for a kind this instance is not set up for", () => {
    expect(createOpener()(GITHUB_SOURCE)).toEqual({ ok: false, error: "vault.source_unsupported" });
    expect(createOpener()(createS3Source())).toEqual({ ok: false, error: "vault.source_unsupported" });
  });

  it("answers credentials unreadable when the keyring was replaced", () => {
    const opener = createOpener({ s3: { kind: "configured", keyring: createKeyring("second"), allowPrivateEndpoints: false } });
    expect(opener(createS3Source())).toEqual({ ok: false, error: "vault.source_credentials_unreadable" });
  });

  it("answers location refused for a bucket on a private address this instance no longer allows", () => {
    const opener = createOpener({ s3: { kind: "configured", keyring: sealingKeyring, allowPrivateEndpoints: false } });
    expect(opener(createS3Source("https://10.0.0.5/"))).toEqual({ ok: false, error: "vault.source_location_refused" });
  });

  it("answers credentials unreadable or location refused for a synced vault", () => {
    const replaced = createOpener({ headlessSync: { kind: "configured", keyring: createKeyring("second"), fakeOrigin: undefined } });
    expect(replaced(createSyncSource("sync-1.example.com"))).toEqual({ ok: false, error: "vault.source_credentials_unreadable" });
    const refused = createOpener({ headlessSync: { kind: "configured", keyring: sealingKeyring, fakeOrigin: undefined } });
    expect(refused(createSyncSource("127.0.0.1:3000"))).toEqual({ ok: false, error: "vault.source_location_refused" });
  });

  it("logs the reason and the kind once, without the account, the location or a secret", () => {
    const opener = createOpener({ s3: { kind: "configured", keyring: createKeyring("second"), allowPrivateEndpoints: false } });
    opener(createS3Source());
    expect(logged).toHaveLength(1);
    const [line = ""] = logged;
    expect(line).toContain("vault.source_credentials_unreadable");
    expect(line).toContain("s3");
    for (const hidden of [USER_ID, "s3.example.com", "notes", "AKIAFICTIONAL", SECRET_KEY]) {
      expect(line).not.toContain(hidden);
    }
  });
});
