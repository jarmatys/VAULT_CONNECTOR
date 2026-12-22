// Opens an account's stored source as the vault source interface, whatever its kind: the GitHub App for a repository,
// the sealed key pair for a bucket, the sealed refresh token for a Dropbox folder, the sealed session and vault key for
// a remote sync vault. A source that does not open says why (`SourceOpenErrorCode`), and the opener logs it once,
// without the account, the location or any secret: an instance not set up for that kind tells the operator to configure
// it, a sealed secret that does not open (a rotated or lost `VAULT_SOURCE_KEYS`) or a location this instance refuses
// tells the account to connect the source again.
import { err, ok, type FetchFunction, type Result } from "@softure-ai/core";
import { createLogger } from "@softure-ai/observability";
import type { ResolveHost } from "@softure-ai/security/server";
import type { DropboxSourceSettings, GithubSourceSettings, HeadlessSyncSourceSettings, S3SourceSettings } from "../settings.ts";
import { openDropboxSource } from "./dropbox/link.ts";
import { createAccountGithubSource } from "./github/link.ts";
import { openHeadlessSyncSource } from "./headless-sync/link.ts";
import type { SyncSocketFactory } from "./headless-sync/sync-socket.ts";
import { selectS3Fetch } from "./s3/s3-fetch.ts";
import { openS3Credentials } from "./s3/s3-credentials.ts";
import { parseS3Location } from "./s3/s3-location.ts";
import { createS3Source } from "./s3/s3-source.ts";
import type { VaultSource } from "./source.ts";
import type { StoredS3Source, StoredSource } from "./store.ts";

export interface SourceOpenerSettings {
  readonly github: GithubSourceSettings;
  readonly s3: S3SourceSettings;
  readonly dropbox: DropboxSourceSettings;
  readonly headlessSync: HeadlessSyncSourceSettings;
  /** The fake GitHub of the end-to-end tests; GitHub calls only. */
  readonly githubFetch?: FetchFunction;
  /** A fake S3 in tests. */
  readonly s3Fetch?: FetchFunction;
  /** A fake resolver for the S3 endpoint's host in tests. */
  readonly s3ResolveHost?: ResolveHost;
  /** The fake Dropbox in tests; Dropbox calls only. */
  readonly dropboxFetch?: FetchFunction;
  /** A fake sync socket in tests. */
  readonly headlessSyncSocketFactory?: SyncSocketFactory;
}

/** Why a stored source does not open. */
export const SOURCE_OPEN_ERROR_CODES = [
  /** This instance is not set up for the source's kind (no GitHub App, no Dropbox app, no vault keyring). */
  "vault.source_unsupported",
  /** The sealed secret does not open with this keyring for this account: the keyring was rotated or lost. */
  "vault.source_credentials_unreadable",
  /** The stored bucket endpoint or sync host no longer passes this instance's rules. */
  "vault.source_location_refused",
] as const;
export type SourceOpenErrorCode = (typeof SOURCE_OPEN_ERROR_CODES)[number];

export type OpenedSource = Result<VaultSource, SourceOpenErrorCode>;
export type SourceOpener = (source: StoredSource) => OpenedSource;

const logger = createLogger("vaultconnector.sources");

export function createSourceOpener(settings: SourceOpenerSettings): SourceOpener {
  return (source) => {
    const opened = openBySourceKind(settings, source);
    if (!opened.ok) logger.warn("a stored vault source did not open", { reason: opened.error, sourceKind: source.kind });
    return opened;
  };
}

function openBySourceKind(settings: SourceOpenerSettings, source: StoredSource): OpenedSource {
  if (source.kind === "github") {
    if (settings.github.kind !== "configured") return err("vault.source_unsupported");
    return ok(createAccountGithubSource({ settings: settings.github, ...(settings.githubFetch === undefined ? {} : { fetch: settings.githubFetch }) }, source));
  }
  if (source.kind === "dropbox") {
    if (settings.dropbox.kind !== "configured") return err("vault.source_unsupported");
    return openDropboxSource({ settings: settings.dropbox, ...(settings.dropboxFetch === undefined ? {} : { fetch: settings.dropboxFetch }) }, source);
  }
  if (source.kind === "headless-sync") {
    if (settings.headlessSync.kind !== "configured") return err("vault.source_unsupported");
    return openHeadlessSyncSource({ settings: settings.headlessSync, ...(settings.headlessSyncSocketFactory === undefined ? {} : { socketFactory: settings.headlessSyncSocketFactory }) }, source);
  }
  return openStoredS3Source(settings.s3, source, { ...(settings.s3Fetch === undefined ? {} : { fetch: settings.s3Fetch }), ...(settings.s3ResolveHost === undefined ? {} : { resolveHost: settings.s3ResolveHost }) });
}

/**
 * The bucket as a source, or why it does not open (above). Unless this instance allows private endpoints, every
 * request goes only to a host whose addresses are all public (`s3/s3-fetch.ts`).
 */
function openStoredS3Source(
  settings: S3SourceSettings,
  source: StoredS3Source,
  seams: { readonly fetch?: FetchFunction; readonly resolveHost?: ResolveHost } = {},
): Result<ReturnType<typeof createS3Source>, SourceOpenErrorCode> {
  if (settings.kind !== "configured") return err("vault.source_unsupported");
  const location = parseS3Location(source, { allowPrivateEndpoints: settings.allowPrivateEndpoints });
  if (!location.ok) return err("vault.source_location_refused");
  const credentials = openS3Credentials(settings.keyring, source.userId, source.sealedCredentials);
  if (credentials === null) return err("vault.source_credentials_unreadable");
  const fetch = selectS3Fetch({ allowPrivateEndpoints: settings.allowPrivateEndpoints, endpoint: location.value.endpoint, ...seams });
  return ok(createS3Source({ location: location.value, credentials, ...(fetch === undefined ? {} : { fetch }) }));
}
