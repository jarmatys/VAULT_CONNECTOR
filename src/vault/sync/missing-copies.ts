// A note whose row says it is copied while its object is gone from the store: a store that was lost, or a database
// restored without it. The sync compares versions only, so on its own it would never copy such a note again.
import type { Clock } from "@softure-ai/core";
import type { Queryable } from "@softure-ai/db";
import { deleteNoteVersion } from "../index/index-store.ts";
import { requestSync } from "./sync-store.ts";

/**
 * Forgets the rows of notes whose object is missing (their passages with them), so no answer names a note that cannot
 * be read, and asks for a full sync: the source's cursor has not moved, so only a sync that compares everything copies
 * them again.
 */
export async function forgetMissingCopies(
  ctx: { readonly db: Queryable; readonly clock: Clock },
  userId: string,
  missing: readonly { readonly path: string; readonly version: string }[],
): Promise<void> {
  let hasForgotten = false;
  for (const note of missing) {
    if (await deleteNoteVersion(ctx.db, { userId, path: note.path, version: note.version })) hasForgotten = true;
  }
  // A row a sync removed meanwhile was not lost: its note left the source or the picks, nothing is to copy again.
  if (hasForgotten) await requestSync(ctx.db, { userId, now: ctx.clock.now(), resetCursor: true });
}
