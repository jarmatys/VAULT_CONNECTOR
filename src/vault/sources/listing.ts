// What the sources without a history share (a bucket, a Dropbox folder, a headless-sync vault): the whole listing is
// the position. It is made once per adapter (one sync step) and kept, its cursor is a hash of every path with its
// version, and the difference since a cursor is "nothing" or "list again", since the sync diffs the listing against
// its copies itself.
import { createHash } from "node:crypto";
import { ok } from "@softure-ai/core";
import type { SourceFile, SourceResult, SourceSnapshot, VaultSource } from "./source.ts";

/**
 * `load` called once and its answer kept for the caller's lifetime, concurrent callers included. A failure is not
 * kept: the next call loads again.
 */
export function keepFirstSuccess<T>(load: () => Promise<SourceResult<T>>): () => Promise<SourceResult<T>> {
  let kept: Promise<SourceResult<T>> | null = null;
  return () => {
    kept ??= load().then((result) => {
      if (!result.ok) kept = null;
      return result;
    });
    return kept;
  };
}

/** `<prefix>-` and the SHA-256 of the sorted `path\tversion` lines: equal listings, equal cursors. */
export function toListingCursor(prefix: string, files: readonly SourceFile[]): string {
  const hash = createHash("sha256");
  for (const file of files) hash.update(`${file.path}\t${file.version}\n`);
  return `${prefix}-${hash.digest("hex")}`;
}

/** The files sorted by path, by code unit (the order the cursor hashes). */
export function sortByPath(files: SourceFile[]): SourceFile[] {
  return files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** The cursor, the tree and the changes of a source whose listing is its position. */
export function createListingReads(readSnapshot: () => Promise<SourceResult<SourceSnapshot>>): Pick<VaultSource, "getCursor" | "listTree" | "listChangesSince"> {
  return {
    async getCursor() {
      const snapshot = await readSnapshot();
      return snapshot.ok ? ok(snapshot.value.cursor) : snapshot;
    },

    listTree: readSnapshot,

    async listChangesSince(cursor) {
      const snapshot = await readSnapshot();
      if (!snapshot.ok) return snapshot;
      // The listing is the difference: the sync diffs it against its copies, so nothing finer is listed here.
      return ok(snapshot.value.cursor === cursor ? { kind: "changes", cursor, changes: [] } : { kind: "full_resync", cursor: snapshot.value.cursor });
    },
  };
}
