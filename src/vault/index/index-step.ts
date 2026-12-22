// One step of an account's indexing, small enough for the background budget: at most `maxNotes` pending notes (fewer
// when `maxMs` runs out while reading, or once they hold `maxPassages`), their passages embedded in calls of at most
// `maxPassages`, then each note's passages replaced on its own. When a call for several notes fails, the first note is
// tried alone, in smaller and smaller calls while the model refuses them, so a slow or a strict one still gets through the vault. Another step is enqueued while pending notes remain. A failed embedding
// call writes nothing, records its code for the panel and asks the queue to retry later; a step repeated after a crash
// redoes at most the notes it had not written.
import { err, foldWords, ok, type Clock, type ErrorCode, type Result } from "@softure-ai/core";
import type { Queryable } from "@softure-ai/db";
import type { FileStorage } from "@softure-ai/files";
import type { Embedder } from "@softure-ai/llm";
import { createAccountNoteStorage } from "../storage/note-storage.ts";
import { requestSync } from "../sync/sync-store.ts";
import { decodeNoteText } from "../toc/note-text.ts";
import { acquireIndexLease, clearIndexFailure, deleteNoteVersion, listPendingNotes, recordIndexFailure, releaseIndexLease, replaceNotePassages, type IndexedPassage, type PendingNote } from "./index-store.ts";
import { describePassage, splitIntoPassages, type Passage } from "./split-into-passages.ts";

export interface IndexLimits {
  /** Notes one step indexes at most. */
  readonly maxNotes: number;
  /** A step reads no further note after this long. */
  readonly maxMs: number;
  /**
   * Passages of one call to the model, which has thirty seconds for it: a small model on a CPU embeds a few a second. A
   * step reads no further note once it holds this many.
   */
  readonly maxPassages: number;
  /** How long to wait before retrying after the model failed. */
  readonly retryAfterSeconds: number;
  /** How long a step holds the account's indexing; past it a crashed step's account is free again. */
  readonly leaseMs: number;
}

const DEFAULT_INDEX_LIMITS: IndexLimits = { maxNotes: 20, maxMs: 20_000, maxPassages: 64, retryAfterSeconds: 300, leaseMs: 600_000 };

/** The `search_text` column's limit; folding can lengthen a text (one ligature may become a whole phrase). */
const MAX_SEARCH_TEXT_LENGTH = 8_000;

/** The model id stored with a keyword-only index. */
export const KEYWORD_ONLY_MODEL = "";

export interface IndexContext {
  readonly db: Queryable;
  readonly clock: Clock;
  readonly storage: FileStorage;
  readonly keySecret: string;
  /** Null: keyword-only index (no embedding model on this instance). */
  readonly embedder: Embedder | null;
  /** Enqueues the account's next step. */
  readonly continueIndex: (userId: string) => Promise<void>;
  readonly limits?: Partial<IndexLimits>;
}

export type IndexStepResult =
  | { readonly kind: "idle" }
  /** Another step indexes the account; it goes on until no note is pending, or the account has no source left. */
  | { readonly kind: "busy" }
  | { readonly kind: "indexed"; readonly notes: number; readonly continued: boolean }
  /** The embedding model failed; nothing was written. */
  | { readonly kind: "retry"; readonly error: ErrorCode; readonly retryAfterSeconds: number };

interface ReadNote {
  readonly note: PendingNote;
  readonly passages: readonly Passage[];
}

export async function runIndexStep(ctx: IndexContext, input: { readonly userId: string }): Promise<IndexStepResult> {
  const limits = { ...DEFAULT_INDEX_LIMITS, ...ctx.limits };
  const now = ctx.clock.now();
  const until = new Date(now.getTime() + limits.leaseMs);
  if (!(await acquireIndexLease(ctx.db, { userId: input.userId, now, until }))) return { kind: "busy" };
  let result: IndexStepResult;
  try {
    result = await indexPendingNotes(ctx, input, limits);
  } finally {
    await releaseIndexLease(ctx.db, { userId: input.userId, until });
  }
  if (result.kind !== "indexed") return result;
  // Looked up after the release: a note that became pending during the step may have sent its own step away as busy.
  const continued = (await listPendingNotes(ctx.db, { userId: input.userId, model: getModelId(ctx), limit: 1 })).length > 0;
  if (continued) await ctx.continueIndex(input.userId);
  return { ...result, continued };
}

function getModelId(ctx: IndexContext): string {
  return ctx.embedder?.modelId ?? KEYWORD_ONLY_MODEL;
}

async function indexPendingNotes(ctx: IndexContext, input: { readonly userId: string }, limits: IndexLimits): Promise<IndexStepResult> {
  const model = getModelId(ctx);
  const pending = await listPendingNotes(ctx.db, { userId: input.userId, model, limit: limits.maxNotes });
  if (pending.length === 0) {
    await clearIndexFailure(ctx.db, input.userId);
    return { kind: "idle" };
  }
  const { read: batch, missing } = await readNotes(ctx, input.userId, pending, limits);
  let read = batch;
  if (missing.length > 0) await forgetMissingCopies(ctx, input.userId, missing);
  let vectors: readonly (readonly number[])[] | null = null;
  if (ctx.embedder !== null) {
    const embed = (notes: readonly ReadNote[]) => embedNotes(ctx, input.userId, notes, { maxPassages: limits.maxPassages, maxMs: limits.leaseMs / 2 });
    let embedded = await embed(read);
    if (!embedded.ok && read.length > 1) {
      read = read.slice(0, 1);
      embedded = await embed(read);
    }
    if (!embedded.ok) {
      await recordIndexFailure(ctx.db, { userId: input.userId, errorCode: embedded.error, now: ctx.clock.now() });
      return { kind: "retry", error: embedded.error, retryAfterSeconds: limits.retryAfterSeconds };
    }
    vectors = embedded.value;
  }
  let offset = 0;
  for (const entry of read) {
    const passages = entry.passages.map((passage, index): IndexedPassage => ({
      ordinal: passage.ordinal,
      heading: passage.heading,
      body: passage.body,
      searchText: foldWords(describePassage(entry.note.title, passage)).slice(0, MAX_SEARCH_TEXT_LENGTH),
      embedding: vectors?.[offset + index] ?? null,
    }));
    offset += entry.passages.length;
    await replaceNotePassages(ctx.db, { userId: input.userId, path: entry.note.path, version: entry.note.version, model, passages, now: ctx.clock.now() });
  }
  await clearIndexFailure(ctx.db, input.userId);
  return { kind: "indexed", notes: read.length, continued: false };
}

/**
 * The vectors of the notes' passages in order, in calls of at most `maxPassages`. A single note whose call fails is
 * tried in calls half the size, down to one passage, for as long as `maxMs` allows.
 */
async function embedNotes(
  ctx: Pick<IndexContext, "embedder" | "clock">,
  userId: string,
  notes: readonly ReadNote[],
  limits: { readonly maxPassages: number; readonly maxMs: number },
): Promise<Result<readonly (readonly number[])[], ErrorCode>> {
  const { embedder, clock } = ctx;
  if (embedder === null) return ok([]);
  const startedAt = clock.now().getTime();
  const texts = notes.flatMap((entry) => entry.passages.map((passage) => describePassage(entry.note.title, passage)));
  const vectors: (readonly number[])[] = [];
  let size = Math.min(limits.maxPassages, texts.length);
  while (vectors.length < texts.length) {
    const embedded = await embedder.embedTexts({ values: texts.slice(vectors.length, vectors.length + size), attributes: { userId } });
    if (embedded.ok) {
      vectors.push(...embedded.value.embeddings);
      continue;
    }
    const canShrink = notes.length === 1 && SHRINKING_ERRORS.has(embedded.error) && size > 1 && clock.now().getTime() - startedAt < limits.maxMs;
    if (!canShrink) return err(embedded.error);
    size = Math.ceil(size / 2);
  }
  return ok(vectors);
}

/** A model out of time, and a server that takes fewer texts a call, which the adapter reports as unavailable. */
const SHRINKING_ERRORS: ReadonlySet<ErrorCode> = new Set<ErrorCode>(["llm.timeout", "llm.unavailable"]);

interface ReadOutcome {
  readonly read: readonly ReadNote[];
  /** Notes whose copy is missing from the store: not indexed. */
  readonly missing: readonly PendingNote[];
}

/** Reads and splits the notes in order, stopping before one that no longer fits the step (always at least one). */
async function readNotes(ctx: IndexContext, userId: string, pending: readonly PendingNote[], limits: Pick<IndexLimits, "maxMs" | "maxPassages">): Promise<ReadOutcome> {
  const storage = createAccountNoteStorage(ctx.storage, ctx.keySecret, userId);
  const startedAt = ctx.clock.now().getTime();
  const read: ReadNote[] = [];
  const missing: PendingNote[] = [];
  let passageCount = 0;
  for (const note of pending) {
    if (read.length + missing.length > 0 && ctx.clock.now().getTime() - startedAt >= limits.maxMs) break;
    const bytes = await storage.readNote(note.path);
    if (bytes === null) {
      missing.push(note);
      continue;
    }
    const passages = splitIntoPassages(decodeNoteText(bytes));
    if (read.length > 0 && passageCount + passages.length > limits.maxPassages) break;
    passageCount += passages.length;
    read.push({ note, passages });
  }
  return { read, missing };
}

/**
 * A copy missing from the store has nothing to index. Its row goes (its passages with it), so search never answers a
 * note that cannot be read, and a full sync is asked for: the source's cursor has not moved, so only a sync that
 * compares everything copies the note again.
 */
async function forgetMissingCopies(ctx: IndexContext, userId: string, missing: readonly PendingNote[]): Promise<void> {
  let hasForgotten = false;
  for (const note of missing) {
    if (await deleteNoteVersion(ctx.db, { userId, path: note.path, version: note.version })) hasForgotten = true;
  }
  // A row a sync removed meanwhile was not lost: its note left the source or the picks, nothing is to copy again.
  if (hasForgotten) await requestSync(ctx.db, { userId, now: ctx.clock.now(), resetCursor: true });
}
