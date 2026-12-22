// The short-lived state of a source link in progress (`vault.source_link_states`): created when the account leaves for
// the provider's consent page, read back once when it returns. Kept apart from the source rows (`store.ts`), which a
// link only writes once it succeeds. Every state names its account (`user_id`) and is found by the sha256 of the value
// that travelled through GitHub or Dropbox, never by the value itself.
import type { Queryable } from "@softure-ai/db";
import { sql } from "drizzle-orm";
import { toDate } from "../row-values.ts";

/** How long a link may take from the consent page back to the callback. */
const LINK_STATE_TTL_MS = 10 * 60 * 1000;

type LinkKind = "github" | "dropbox";

/**
 * Starts a link: the account's expired states go, the new one is stored by its hash and lives `LINK_STATE_TTL_MS`.
 * A Dropbox link carries the folder the account named; a GitHub link carries none.
 */
export async function createLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly codeVerifier: string; readonly now: Date; readonly dropboxFolder?: string },
): Promise<void> {
  const kind: LinkKind = input.dropboxFolder === undefined ? "github" : "dropbox";
  const expiresAt = new Date(input.now.getTime() + LINK_STATE_TTL_MS);
  await db.execute(sql`DELETE FROM vault.source_link_states WHERE user_id = ${input.userId} AND expires_at <= ${input.now.toISOString()}`);
  await db.execute(sql`
    INSERT INTO vault.source_link_states (state_hash, user_id, code_verifier, created_at, expires_at, kind, dropbox_folder)
    VALUES (${input.stateHash}, ${input.userId}, ${input.codeVerifier}, ${input.now.toISOString()}, ${expiresAt.toISOString()},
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

/**
 * The setup step without a state: the account's live GitHub states that wait for an installation give way to a new one
 * that carries it. False, and nothing stored, when the account has started no link in the last ten minutes.
 */
export async function replaceWaitingLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly codeVerifier: string; readonly installationId: number; readonly now: Date },
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const waiting = await tx.execute(sql`
      DELETE FROM vault.source_link_states
      WHERE user_id = ${input.userId} AND kind = 'github' AND github_installation_id IS NULL AND expires_at > ${input.now.toISOString()}
      RETURNING state_hash`);
    if (waiting.rows.length === 0) return false;
    await createLinkState(tx, input);
    return (await attachInstallationToLinkState(tx, input)) !== null;
  });
}

type ConsumedRow = {
  readonly github_installation_id: string | number | null;
  readonly dropbox_folder: string | null;
  readonly code_verifier: string;
  readonly expires_at: string | Date;
};

/**
 * Deletes the account's state of `kind` (live or not: a state is read at most once) and answers its row while it was
 * still live; null when there was none or it had expired.
 */
async function consumeLiveLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly now: Date; readonly kind: LinkKind },
): Promise<ConsumedRow | null> {
  const result = await db.execute<ConsumedRow>(sql`
    DELETE FROM vault.source_link_states
    WHERE state_hash = ${input.stateHash} AND user_id = ${input.userId} AND kind = ${input.kind}
    RETURNING github_installation_id, dropbox_folder, code_verifier, expires_at`);
  const row = result.rows[0];
  if (row === undefined || toDate(row.expires_at).getTime() <= input.now.getTime()) return null;
  return row;
}

/** The GitHub callback step: deletes the account's set-up state and answers what it carried; null when there is none. */
export async function consumeLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly now: Date },
): Promise<{ readonly installationId: number; readonly codeVerifier: string } | null> {
  const row = await consumeLiveLinkState(db, { ...input, kind: "github" });
  if (row === null || row.github_installation_id === null) return null;
  return { installationId: Number(row.github_installation_id), codeVerifier: row.code_verifier };
}

/** The Dropbox callback step: deletes the account's live Dropbox state and answers what it carried; null when there is none. */
export async function consumeDropboxLinkState(
  db: Queryable,
  input: { readonly userId: string; readonly stateHash: string; readonly now: Date },
): Promise<{ readonly folder: string; readonly codeVerifier: string } | null> {
  const row = await consumeLiveLinkState(db, { ...input, kind: "dropbox" });
  if (row === null || row.dropbox_folder === null) return null;
  return { folder: row.dropbox_folder, codeVerifier: row.code_verifier };
}
