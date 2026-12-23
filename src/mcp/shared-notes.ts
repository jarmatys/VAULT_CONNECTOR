// What an assistant may read of an account, decided on every call: the rows of the table of contents that lie inside
// a folder the account shares now. A copy can outlive its pick until the next sync removes it (VC-8); filtering by the
// current picks keeps such a note out of every answer in that window (NFR-2). Every query names the account.
import type { Queryable } from "@softure-ai/db";
import { isPathShared, listSharedFolders } from "../vault/folders/shared-folders.ts";
import { listNotes, type StoredNote } from "../vault/sync/sync-store.ts";

export interface SharedNotes {
  readonly folders: readonly string[];
  readonly notes: readonly StoredNote[];
}

/** `keySecret` null: the instance has no note store, so nothing was ever copied and no note is listed. */
export async function loadSharedNotes(db: Queryable, userId: string, keySecret: string | null): Promise<SharedNotes> {
  const folders = (await listSharedFolders(db, userId)).map((folder) => folder.path);
  if (folders.length === 0 || keySecret === null) return { folders, notes: [] };
  const notes = (await listNotes(db, userId, keySecret)).filter((note) => isPathShared(note.path, folders));
  return { folders, notes };
}

/** Case- and accent-insensitive form for matching: marks dropped and the stroked l (U+0142) read as l, so "Lodz" finds its accented form. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[\u0142\u0141]/g, "l").toLowerCase();
}

/** A folder as an assistant may write it: NFC, trimmed, without leading or trailing slashes (`""` is the top). */
export function normalizeFolder(folder: string): string {
  return folder.normalize("NFC").trim().replace(/^\/+|\/+$/g, "");
}

/**
 * The folder among `folders` that a normalised request names: the exact one, else the first whose folded form equals
 * the folded request (case and accents ignored, as for note paths). Null when none fits. Shared by `vault_index` and
 * `search_vault`, so both tools accept the same spellings.
 */
export function matchFolder(requested: string, folders: Iterable<string>): string | null {
  const candidates = [...folders];
  if (candidates.includes(requested)) return requested;
  const folded = foldText(requested);
  return candidates.find((folder) => foldText(folder) === folded) ?? null;
}

/**
 * The shared note an assistant's path names: the exact path after NFC normalisation (a leading slash dropped), else the
 * one note whose folded path equals the folded request. Null when none or several fit.
 */
export function resolveNotePath(requested: string, notes: readonly StoredNote[]): StoredNote | null {
  const path = requested.normalize("NFC").trim().replace(/^\/+/, "");
  if (path === "") return null;
  const exact = notes.find((note) => note.path.normalize("NFC") === path);
  if (exact !== undefined) return exact;
  const folded = foldText(path);
  const candidates = notes.filter((note) => foldText(note.path) === folded);
  return candidates.length === 1 ? (candidates[0] ?? null) : null;
}
