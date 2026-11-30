// The account's source and the link flow's one-time states in the `vault` schema. Every read and write names the
// account (`user_id`), so one account never reaches another's row; the states are found by the sha256 of the value
// that travelled through GitHub or Dropbox, never by the value itself. A source is a git repository, an S3-compatible
// bucket, a Dropbox folder or a remote vault of the account's sync subscription; an S3 key pair, a Dropbox refresh token
// and a sync session token with its vault key are stored only sealed, and only the adapter that reads the source opens
// them. A sync vault's encryption password is never stored.
import type { Queryable } from "@softure-ai/db";
import { sql, type SQL } from "drizzle-orm";
import { isEncryptionVersion, type EncryptionVersion } from "./headless-sync/sync-crypto.ts";
import { toDate } from "../row-values.ts";

export type SourceStatus = "connected" | "disconnected";

interface StoredSourceBase {
  readonly id: string;
  /** The account the source belongs to; a sealed key pair opens only for it. */
  readonly userId: string;
  readonly status: SourceStatus;
  readonly connectedAt: Date;
  readonly checkedAt: Date;
  readonly disconnectedAt: Date | null;
}

export interface StoredGithubSource extends StoredSourceBase {
  readonly kind: "github";
  readonly installationId: number;
  readonly repositoryId: number;
  readonly repositoryFullName: string;
  readonly defaultBranch: string;
}

export interface StoredS3Source extends StoredSourceBase {
  readonly kind: "s3";
  /** Origin and optional base path, ending with `/`. */
  readonly endpoint: string;
  readonly region: string;
  readonly bucket: string;
  readonly prefix: string;
  /** The sealed key pair (`s3-credentials.ts`); never shown, never logged. */
  readonly sealedCredentials: string;
}

export interface StoredDropboxSource extends StoredSourceBase {
  readonly kind: "dropbox";
  /** `dbid:…`, the Dropbox account that granted access. */
  readonly accountId: string;
  /** `/Obsidian/My vault`, or `""` for the root of the grant. */
  readonly folder: string;
  /** The sealed refresh token (`dropbox-credentials.ts`); never shown, never logged. */
  readonly sealedCredentials: string;
}

export type HeadlessSyncEncryption = "standard" | "e2ee";

export interface StoredHeadlessSyncSource extends StoredSourceBase {
  readonly kind: "headless-sync";
  /** The remote vault's id at the sync service. */
  readonly vaultId: string;
  /** The vault's name, as the service lists it (shown in the panel). */
  readonly vaultName: string;
  /** `host[:port]` the service named for the vault's socket. */
  readonly host: string;
  readonly salt: string;
  readonly encryption: HeadlessSyncEncryption;
  readonly encryptionVersion: EncryptionVersion;
  /** The sealed session token and vault key (`headless-sync-credentials.ts`); never shown, never logged. */
  readonly sealedCredentials: string;
}

/** One remote vault as connected. */
export interface HeadlessSyncVaultRecord {
  readonly id: string;
  readonly name: string;
  readonly host: string;
  readonly salt: string;
  readonly encryption: HeadlessSyncEncryption;
  readonly encryptionVersion: EncryptionVersion;
}

export type StoredSource = StoredGithubSource | StoredS3Source | StoredDropboxSource | StoredHeadlessSyncSource;

/** Where an S3 vault lives, as stored. */
export interface S3LocationRecord {
  readonly endpoint: string;
  readonly region: string;
  readonly bucket: string;
  readonly prefix: string;
}

/** The source's name for the panel and the assistant: the repository, the bucket at its host, or the Dropbox folder. */
export function getSourceLabel(source: StoredSource): string {
  if (source.kind === "github") return source.repositoryFullName;
  if (source.kind === "dropbox") return source.folder === "" ? "Dropbox" : `${source.folder} (Dropbox)`;
  if (source.kind === "headless-sync") return `${source.vaultName} (sync)`;
  const host = new URL(source.endpoint).host;
  return `${source.prefix === "" ? source.bucket : `${source.bucket}/${source.prefix}`} (${host})`;
}

export interface GithubRepositoryRecord {
  readonly id: number;
  readonly fullName: string;
  readonly defaultBranch: string;
}

interface SourceRow extends Record<string, unknown> {
  readonly id: string;
  readonly user_id: string;
  readonly kind: string;
  readonly status: string;
  readonly github_installation_id: string | number | null;
  readonly github_repository_id: string | number | null;
  readonly repository_full_name: string | null;
  readonly default_branch: string | null;
  readonly s3_endpoint: string | null;
  readonly s3_region: string | null;
  readonly s3_bucket: string | null;
  readonly s3_prefix: string | null;
  readonly s3_credentials: string | null;
  readonly dropbox_account_id: string | null;
  readonly dropbox_folder: string | null;
  readonly dropbox_credentials: string | null;
  readonly headless_vault_id: string | null;
  readonly headless_vault_name: string | null;
  readonly headless_host: string | null;
  readonly headless_salt: string | null;
  readonly headless_encryption: string | null;
  readonly headless_encryption_version: string | number | null;
  readonly headless_credentials: string | null;
  readonly connected_at: string | Date;
  readonly checked_at: string | Date;
  readonly disconnected_at: string | Date | null;
}

const SOURCE_COLUMNS = sql`id, user_id, kind, status, github_installation_id, github_repository_id, repository_full_name, default_branch,
  s3_endpoint, s3_region, s3_bucket, s3_prefix, s3_credentials, dropbox_account_id, dropbox_folder, dropbox_credentials,
  headless_vault_id, headless_vault_name, headless_host, headless_salt, headless_encryption, headless_encryption_version,
  headless_credentials, connected_at, checked_at, disconnected_at`;

/** The account's source, or null when it has none. */
export async function findSource(db: Queryable, userId: string): Promise<StoredSource | null> {
  const result = await db.execute<SourceRow>(sql`SELECT ${SOURCE_COLUMNS} FROM vault.sources WHERE user_id = ${userId}`);
  const row = result.rows[0];
  return row === undefined ? null : toSource(row);
}

type SourceKind = StoredSource["kind"];

/** The columns each kind of source fills; replacing a source clears every other kind's columns. */
const KIND_COLUMNS = {
  github: ["github_installation_id", "github_repository_id", "repository_full_name", "default_branch"],
  s3: ["s3_endpoint", "s3_region", "s3_bucket", "s3_prefix", "s3_credentials"],
  dropbox: ["dropbox_account_id", "dropbox_folder", "dropbox_credentials"],
  "headless-sync": [
    "headless_vault_id",
    "headless_vault_name",
    "headless_host",
    "headless_salt",
    "headless_encryption",
    "headless_encryption_version",
    "headless_credentials",
  ],
} as const satisfies Record<SourceKind, readonly string[]>;

type KindValues<K extends SourceKind> = Readonly<Record<(typeof KIND_COLUMNS)[K][number], string | number>>;

/**
 * Connects (or reconnects) the account to a source of `kind`, replacing any earlier one, in one transaction that first
 * locks the account's source row: a concurrent save of picks (which locks the same row) either lands before and is
 * cleared here, or waits and sees the new source. Picks name folders of one place; they go unless the earlier source is
 * the same place (`samePlace`, a condition on the stored row), since nothing is shared before a pick.
 */
async function replaceSource<K extends SourceKind>(
  db: Queryable,
  input: { readonly userId: string; readonly kind: K; readonly values: KindValues<K>; readonly samePlace: SQL; readonly now: Date },
): Promise<StoredSource> {
  const now = input.now.toISOString();
  const ownColumns: readonly string[] = KIND_COLUMNS[input.kind];
  const values: Readonly<Record<string, string | number>> = input.values;
  const allColumns = Object.values(KIND_COLUMNS).flat();
  const insertColumns = sql.join(ownColumns.map((column) => sql.identifier(column)), sql`, `);
  const insertValues = sql.join(ownColumns.map((column) => sql`${values[column]}`), sql`, `);
  const updates = sql.join(
    allColumns.map((column) => (ownColumns.includes(column) ? sql`${sql.identifier(column)} = EXCLUDED.${sql.identifier(column)}` : sql`${sql.identifier(column)} = NULL`)),
    sql`, `,
  );
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT id FROM vault.sources WHERE user_id = ${input.userId} FOR UPDATE`);
    await tx.execute(sql`
      DELETE FROM vault.shared_folders WHERE user_id = ${input.userId}
        AND source_id IN (SELECT id FROM vault.sources WHERE user_id = ${input.userId} AND NOT (kind = ${input.kind} AND ${input.samePlace}))`);
    const result = await tx.execute<SourceRow>(sql`
      INSERT INTO vault.sources (user_id, kind, status, ${insertColumns}, connected_at, checked_at, disconnected_at)
      VALUES (${input.userId}, ${input.kind}, 'connected', ${insertValues}, ${now}, ${now}, NULL)
      ON CONFLICT (user_id) DO UPDATE SET kind = EXCLUDED.kind, status = 'connected', ${updates},
        connected_at = EXCLUDED.connected_at, checked_at = EXCLUDED.checked_at, disconnected_at = NULL
      RETURNING ${SOURCE_COLUMNS}`);
    const row = result.rows[0];
    if (row === undefined) throw new Error(`Saving the account's ${input.kind} source returned no row`);
    return toSource(row);
  });
}

/** Connects (or reconnects) the account to one repository of an installation; picks stay for the same repository. */
export async function saveGithubSource(
  db: Queryable,
  input: { readonly userId: string; readonly installationId: number; readonly repository: GithubRepositoryRecord; readonly now: Date },
): Promise<StoredGithubSource> {
  const saved = await replaceSource(db, {
    userId: input.userId,
    kind: "github",
    values: {
      github_installation_id: input.installationId,
      github_repository_id: input.repository.id,
      repository_full_name: input.repository.fullName,
      default_branch: input.repository.defaultBranch,
    },
    samePlace: sql`github_repository_id = ${input.repository.id}`,
    now: input.now,
  });
  return saved as StoredGithubSource;
}

/** Connects (or reconnects, with new keys) the account to an S3 location; picks stay for the same location. */
export async function saveS3Source(
  db: Queryable,
  input: { readonly userId: string; readonly location: S3LocationRecord; readonly sealedCredentials: string; readonly now: Date },
): Promise<StoredS3Source> {
  const { endpoint, region, bucket, prefix } = input.location;
  const saved = await replaceSource(db, {
    userId: input.userId,
    kind: "s3",
    values: { s3_endpoint: endpoint, s3_region: region, s3_bucket: bucket, s3_prefix: prefix, s3_credentials: input.sealedCredentials },
    samePlace: sql`s3_endpoint = ${endpoint} AND s3_bucket = ${bucket} AND s3_prefix = ${prefix}`,
    now: input.now,
  });
  return saved as StoredS3Source;
}

/**
 * Connects (or reconnects, with a new grant) the account to a Dropbox folder; picks stay for the same Dropbox account
 * and folder.
 */
export async function saveDropboxSource(
  db: Queryable,
  input: { readonly userId: string; readonly accountId: string; readonly folder: string; readonly sealedCredentials: string; readonly now: Date },
): Promise<StoredDropboxSource> {
  const saved = await replaceSource(db, {
    userId: input.userId,
    kind: "dropbox",
    values: { dropbox_account_id: input.accountId, dropbox_folder: input.folder, dropbox_credentials: input.sealedCredentials },
    samePlace: sql`dropbox_account_id = ${input.accountId} AND lower(dropbox_folder) = lower(${input.folder})`,
    now: input.now,
  });
  return saved as StoredDropboxSource;
}

/**
 * Connects (or reconnects, with a new session) the account to one remote vault of its sync subscription; picks stay
 * for the same vault.
 */
export async function saveHeadlessSyncSource(
  db: Queryable,
  input: { readonly userId: string; readonly vault: HeadlessSyncVaultRecord; readonly sealedCredentials: string; readonly now: Date },
): Promise<StoredHeadlessSyncSource> {
  const { vault } = input;
  const saved = await replaceSource(db, {
    userId: input.userId,
    kind: "headless-sync",
    values: {
      headless_vault_id: vault.id,
      headless_vault_name: vault.name,
      headless_host: vault.host,
      headless_salt: vault.salt,
      headless_encryption: vault.encryption,
      headless_encryption_version: vault.encryptionVersion,
      headless_credentials: input.sealedCredentials,
    },
    samePlace: sql`headless_vault_id = ${vault.id}`,
    now: input.now,
  });
  return saved as StoredHeadlessSyncSource;
}

/**
 * Records a check of the account's source: still connected (with the repository's current name and branch), or
 * disconnected (the first time keeps its moment). Answers the row as it is now, or null when the account has none.
 */
export async function recordSourceCheck(
  db: Queryable,
  input: { readonly userId: string; readonly now: Date; readonly outcome: { readonly kind: "connected"; readonly repository: GithubRepositoryRecord } | { readonly kind: "disconnected" } },
): Promise<StoredSource | null> {
  const now = input.now.toISOString();
  const result =
    input.outcome.kind === "connected"
      ? await db.execute<SourceRow>(sql`
          UPDATE vault.sources SET status = 'connected', disconnected_at = NULL, checked_at = ${now},
            repository_full_name = ${input.outcome.repository.fullName}, default_branch = ${input.outcome.repository.defaultBranch}
          WHERE user_id = ${input.userId} AND kind = 'github' AND github_repository_id = ${input.outcome.repository.id}
          RETURNING ${SOURCE_COLUMNS}`)
      : await db.execute<SourceRow>(sql`
          UPDATE vault.sources SET status = 'disconnected', checked_at = ${now}, disconnected_at = COALESCE(disconnected_at, ${now})
          WHERE user_id = ${input.userId}
          RETURNING ${SOURCE_COLUMNS}`);
  const row = result.rows[0];
  return row === undefined ? null : toSource(row);
}

/** Forgets the account's source (a GitHub installation stays until the account removes it there; Dropbox: `link.ts`). */
export async function deleteSource(db: Queryable, userId: string): Promise<void> {
  await db.execute(sql`DELETE FROM vault.sources WHERE user_id = ${userId}`);
}

/**
 * Starts a link: the account's expired states go, the new one is stored by its hash. A Dropbox link carries the folder
 * the account named; a GitHub link carries none.
 */
export async function createLinkState(
  db: Queryable,
  input: {
    readonly userId: string;
    readonly stateHash: string;
    readonly codeVerifier: string;
    readonly now: Date;
    readonly expiresAt: Date;
    readonly dropboxFolder?: string;
  },
): Promise<void> {
  const kind = input.dropboxFolder === undefined ? "github" : "dropbox";
  await db.execute(sql`DELETE FROM vault.source_link_states WHERE user_id = ${input.userId} AND expires_at <= ${input.now.toISOString()}`);
  await db.execute(sql`
    INSERT INTO vault.source_link_states (state_hash, user_id, code_verifier, created_at, expires_at, kind, dropbox_folder)
    VALUES (${input.stateHash}, ${input.userId}, ${input.codeVerifier}, ${input.now.toISOString()}, ${input.expiresAt.toISOString()},
      ${kind}, ${input.dropboxFolder ?? null})`);
}

/**
 * The setup step: records the installation id on the account's live state that has none yet and answers the state's
 * PKCE verifier; null when no such state exists (another account's, expired, already set up, consumed).
 */
export async function attachInstallationToLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly installationId: number; readonly now: Date },
): Promise<string | null> {
  const result = await db.execute<{ code_verifier: string }>(sql`
    UPDATE vault.source_link_states SET github_installation_id = ${input.installationId}
    WHERE state_hash = ${input.stateHash} AND user_id = ${input.userId} AND expires_at > ${input.now.toISOString()}
      AND kind = 'github' AND github_installation_id IS NULL
    RETURNING code_verifier`);
  return result.rows[0]?.code_verifier ?? null;
}

/** The callback step: deletes the account's live, set-up state and answers what it carried; null when there is none. */
export async function consumeLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly now: Date },
): Promise<{ readonly installationId: number; readonly codeVerifier: string } | null> {
  const result = await db.execute<{ github_installation_id: string | number | null; code_verifier: string; expires_at: string | Date }>(sql`
    DELETE FROM vault.source_link_states
    WHERE state_hash = ${input.stateHash} AND user_id = ${input.userId} AND kind = 'github'
    RETURNING github_installation_id, code_verifier, expires_at`);
  const row = result.rows[0];
  if (row === undefined || row.github_installation_id === null) return null;
  if (toDate(row.expires_at).getTime() <= input.now.getTime()) return null;
  return { installationId: Number(row.github_installation_id), codeVerifier: row.code_verifier };
}

/** The Dropbox callback step: deletes the account's live Dropbox state and answers what it carried; null when there is none. */
export async function consumeDropboxLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly now: Date },
): Promise<{ readonly folder: string; readonly codeVerifier: string } | null> {
  const result = await db.execute<{ dropbox_folder: string | null; code_verifier: string; expires_at: string | Date }>(sql`
    DELETE FROM vault.source_link_states
    WHERE state_hash = ${input.stateHash} AND user_id = ${input.userId} AND kind = 'dropbox'
    RETURNING dropbox_folder, code_verifier, expires_at`);
  const row = result.rows[0];
  if (row === undefined || row.dropbox_folder === null) return null;
  if (toDate(row.expires_at).getTime() <= input.now.getTime()) return null;
  return { folder: row.dropbox_folder, codeVerifier: row.code_verifier };
}

function toSource(row: SourceRow): StoredSource {
  if (row.status !== "connected" && row.status !== "disconnected") {
    throw new Error(`Reading a vault source: unknown status (${row.status})`);
  }
  const base: StoredSourceBase = {
    id: row.id,
    userId: row.user_id,
    status: row.status,
    connectedAt: toDate(row.connected_at),
    checkedAt: toDate(row.checked_at),
    disconnectedAt: row.disconnected_at === null ? null : toDate(row.disconnected_at),
  };
  if (row.kind === "github" && row.github_installation_id !== null && row.github_repository_id !== null && row.repository_full_name !== null && row.default_branch !== null) {
    return {
      ...base,
      kind: "github",
      installationId: Number(row.github_installation_id),
      repositoryId: Number(row.github_repository_id),
      repositoryFullName: row.repository_full_name,
      defaultBranch: row.default_branch,
    };
  }
  if (row.kind === "s3" && row.s3_endpoint !== null && row.s3_region !== null && row.s3_bucket !== null && row.s3_prefix !== null && row.s3_credentials !== null) {
    return { ...base, kind: "s3", endpoint: row.s3_endpoint, region: row.s3_region, bucket: row.s3_bucket, prefix: row.s3_prefix, sealedCredentials: row.s3_credentials };
  }
  if (row.kind === "dropbox" && row.dropbox_account_id !== null && row.dropbox_folder !== null && row.dropbox_credentials !== null) {
    return { ...base, kind: "dropbox", accountId: row.dropbox_account_id, folder: row.dropbox_folder, sealedCredentials: row.dropbox_credentials };
  }
  if (row.kind === "headless-sync" && row.headless_vault_id !== null && row.headless_vault_name !== null && row.headless_host !== null
    && row.headless_salt !== null && (row.headless_encryption === "standard" || row.headless_encryption === "e2ee")
    && row.headless_encryption_version !== null && row.headless_credentials !== null) {
    const encryptionVersion = Number(row.headless_encryption_version);
    if (isEncryptionVersion(encryptionVersion)) {
      return {
        ...base,
        kind: "headless-sync",
        vaultId: row.headless_vault_id,
        vaultName: row.headless_vault_name,
        host: row.headless_host,
        salt: row.headless_salt,
        encryption: row.headless_encryption,
        encryptionVersion,
        sealedCredentials: row.headless_credentials,
      };
    }
  }
  throw new Error(`Reading a vault source: unknown kind or missing fields (${row.kind})`);
}
