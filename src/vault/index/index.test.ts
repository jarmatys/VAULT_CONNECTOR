// The index on a test database, after a real sync from a source in memory, run through the jobs as the worker runs
// them: picked notes cut into passages with vectors, a changed note re-indexed, a removed note's passages gone, other
// accounts untouched, a new model re-embeds, a keyword-only index without a model, a failing model retried and shown,
// and a large vault indexed in bounded steps.
import { createTestAccount } from "@softure-ai/auth/testing";
import { createTestClock, err, type TestClock } from "@softure-ai/core";
import type { TestDatabase } from "@softure-ai/db/testing";
import type { FileStorage } from "@softure-ai/files";
import { createMemoryStorage, type MemoryStorage } from "@softure-ai/files/testing";
import { claimJobs } from "@softure-ai/jobs/server";
import { listJobs, runDueJobs } from "@softure-ai/jobs/testing";
import { createEmbedder, openAiCompatibleEmbeddingModel, type Embedder, type WorkersAiBinding } from "@softure-ai/llm";
import { embedWords, fakeEmbeddingModel, type FakeEmbeddingModel } from "@softure-ai/llm/testing";
import { getSpend } from "@softure-ai/metering/server";
import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import config from "../../../softure.config.ts";
import { EMBEDDING_PROVIDER } from "../limits/embedding-spend.ts";
import { saveSharedFolders } from "../folders/shared-folders.ts";
import { saveGithubSource } from "../sources/store.ts";
import { createAccountNoteStorage } from "../storage/note-storage.ts";
import { createVaultSyncJobHandlers, enqueueVaultSync, VAULT_SYNC_QUEUE } from "../sync/sync-jobs.ts";
import { listNotes } from "../sync/sync-store.ts";
import { createFakeSource, toOpenedSource, type FakeSource } from "../testing/fake-source.ts";
import { createVaultTestDatabase } from "../testing/test-database.ts";
import { createIndexEmbedder, EMBEDDING_DIMENSIONS } from "./embedding-settings.ts";
import { createVaultIndexJobHandlers, enqueueVaultIndex, VAULT_INDEX_CHECK_QUEUE, VAULT_INDEX_QUEUE } from "./index-jobs.ts";
import { createAccountCipher } from "../content/account-cipher.ts";
import { deleteNoteVersion, getIndexProgress, getPassageFieldName } from "./index-store.ts";
import type { IndexLimits } from "./index-step.ts";

const SECRET = "test-key-secret-0123456789abcdef0123";
const T0 = new Date("2026-11-17T12:00:30Z");
const REPOSITORY = { id: 501, fullName: "alice/notes", defaultBranch: "main" };
const FOLDERS = new Set(["Work", "Personal"]);

let database: TestDatabase;
let clock: TestClock;
let storage: MemoryStorage;
let sources: Map<string, FakeSource>;
let aliceId: string;
let bobId: string;

beforeEach(async () => {
  database = await createVaultTestDatabase(config.modules);
  clock = createTestClock(T0);
  storage = createMemoryStorage();
  sources = new Map();
  aliceId = (await createTestAccount(database.db, { email: "alice@example.com", password: "a long test password" })).id;
  bobId = (await createTestAccount(database.db, { email: "bob@example.com", password: "a long test password" })).id;
});

afterEach(async () => {
  await database.close();
});

function jobsContext() {
  return { db: database.db, clock, config };
}

function embedderFor(model: FakeEmbeddingModel): Embedder {
  return createEmbedder({ model, dimensions: EMBEDDING_DIMENSIONS, maxRetries: 0 });
}

async function connect(userId: string, files: Record<string, string>, picks: string[]): Promise<FakeSource> {
  const stored = await saveGithubSource(database.db, { userId, installationId: 7, githubUserId: 1001, repository: REPOSITORY, now: clock.now() });
  const source = createFakeSource(files);
  sources.set(stored.id, source);
  const saved = await saveSharedFolders(database.db, { userId, paths: picks, knownFolders: FOLDERS, now: clock.now() });
  expect(saved.ok).toBe(true);
  return source;
}

async function sync(userId: string) {
  await enqueueVaultSync(jobsContext(), { userId, trigger: "webhook" });
  const handlers = createVaultSyncJobHandlers({ storage: { storage, keySecret: SECRET }, openSource: (source) => toOpenedSource(sources.get(source.id)) });
  return runDueJobs(jobsContext(), { handlers, queues: [VAULT_SYNC_QUEUE], random: () => 0 });
}

async function index(embedder: Embedder | null, limits: Partial<IndexLimits> = {}) {
  const handlers = createVaultIndexJobHandlers({ storage: { storage, keySecret: SECRET }, embedder, limits });
  return runDueJobs(jobsContext(), { handlers, queues: [VAULT_INDEX_QUEUE], random: () => 0 });
}

/** The passages as stored: heading and body opened with the account's key, the search text as its tokens. */
async function readPassages(userId: string) {
  const result = await database.db.execute<{ path: string; ordinal: number; heading: string; body: string; search_text: string; has_vector: boolean }>(sql`
    SELECT path, ordinal, heading, body, search_text, embedding IS NOT NULL AS has_vector
    FROM vault.passages WHERE user_id = ${userId} ORDER BY path, ordinal`);
  const cipher = createAccountCipher(SECRET, userId);
  return result.rows.map((row) => ({
    ...row,
    heading: cipher.openText(getPassageFieldName("heading", row.path, row.ordinal), row.heading),
    body: cipher.openText(getPassageFieldName("body", row.path, row.ordinal), row.body),
  }));
}

/** The search text tokens a folded text is stored as, for the account. */
function tokensOf(userId: string, folded: string): string {
  return createAccountCipher(SECRET, userId).toSearchTokens(folded).join(" ");
}

async function readVector(userId: string, path: string, ordinal: number): Promise<number[]> {
  const result = await database.db.execute<{ embedding: string }>(sql`
    SELECT embedding::text AS embedding FROM vault.passages WHERE user_id = ${userId} AND path = ${path} AND ordinal = ${ordinal}`);
  return JSON.parse(result.rows[0]?.embedding ?? "[]") as number[];
}

describe("indexing synced notes", () => {
  it("indexes notes a sync copied while the account's index step was running, without waiting for the check (#125)", async () => {
    const source = await connect(aliceId, { "Work/A.md": "First" }, ["Work"]);
    await sync(aliceId);
    // The step that the first sync enqueued is running and has already looked for pending notes.
    expect(await claimJobs(jobsContext(), { queue: VAULT_INDEX_QUEUE, limit: 1, workerId: "worker" })).toHaveLength(1);
    source.write("Work/B.md", "Second");
    expect((await sync(aliceId)).failed).toBe(0);
    expect((await listJobs(database.db)).filter((job) => job.queue === VAULT_INDEX_QUEUE && job.status === "pending")).toHaveLength(1);
    expect((await index(null)).failed).toBe(0);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "" })).toMatchObject({ notes: 2, indexed: 2, failure: null });
  });

  it.each([
    { name: "a NUL character in its text and title", text: "---\ntitle: Odd \u0000 title\ntags: [a\u0000b]\n---\nBody \u0000 text" },
    { name: "a heading longer than the column", text: `# ${"long ".repeat(600)}\nBody` },
    { name: "characters that fold into a longer text than the column", text: "\ufdfa".repeat(1_500) },
  ])("indexes a note with $name and every note after it", async ({ text }) => {
    await connect(aliceId, { "Work/A.md": "First", "Work/B.md": text, "Work/C.md": "Last" }, ["Work"]);
    expect((await sync(aliceId)).failed).toBe(0);
    expect((await index(null)).failed).toBe(0);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "" })).toMatchObject({ notes: 3, indexed: 3, failure: null });
  });

  it("cuts every picked note into passages with folded text and a vector, after a sync enqueues it", async () => {
    await connect(aliceId, { "Work/Acme.md": "# Meetings\nWeekly call with the client.\n\n# Budget\nPlan for next year.", "Personal/Diary.md": "Private." }, ["Work"]);
    await sync(aliceId);
    expect((await listJobs(database.db)).filter((job) => job.queue === VAULT_INDEX_QUEUE && job.status === "pending")).toHaveLength(1);

    const model = fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, modelId: "fake-embed" });
    await index(embedderFor(model));

    expect(await readPassages(aliceId)).toEqual([
      { path: "Work/Acme.md", ordinal: 0, heading: "Meetings", body: "Weekly call with the client.", search_text: tokensOf(aliceId, "meetings weekly call with the client"), has_vector: true },
      { path: "Work/Acme.md", ordinal: 1, heading: "Budget", body: "Plan for next year.", search_text: tokensOf(aliceId, "meetings budget plan for next year"), has_vector: true },
    ]);
    // Stored, neither the passages nor the table of contents hold the note's words.
    const raw = await database.db.execute<{ row: string }>(sql`
      SELECT p::text AS row FROM vault.passages p WHERE user_id = ${aliceId}
      UNION ALL SELECT concat_ws(' ', n.title, n.tags::text, n.aliases::text, n.description) FROM vault.notes n WHERE user_id = ${aliceId}`);
    for (const word of ["Meetings", "Weekly", "client", "Budget", "Acme"]) {
      expect(raw.rows.map((row) => row.row.replace(/Work\/Acme\.md/g, "")).join("\n")).not.toContain(word.toLowerCase());
    }
    const stored = await readVector(aliceId, "Work/Acme.md", 0);
    const expected = embedWords("Meetings\nWeekly call with the client.", EMBEDDING_DIMENSIONS);
    // pgvector keeps 32-bit floats.
    expect(stored).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(Math.max(...stored.map((value, item) => Math.abs(value - (expected[item] ?? 0))))).toBeLessThan(1e-6);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "fake-embed" })).toMatchObject({ notes: 1, indexed: 1, passages: 2, failure: null, lastIndexedAt: T0 });
  });

  it("re-indexes a changed note, drops a removed note's passages and leaves another account alone", async () => {
    const alice = await connect(aliceId, { "Work/A.md": "first text", "Work/B.md": "kept text" }, ["Work"]);
    await connect(bobId, { "Work/A.md": "bob text" }, ["Work"]);
    const embedder = embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS }));
    await sync(aliceId);
    await sync(bobId);
    await index(embedder);

    alice.write("Work/A.md", "second text");
    alice.remove("Work/B.md");
    await sync(aliceId);
    await index(embedder);

    expect((await readPassages(aliceId)).map((row) => [row.path, row.body])).toEqual([["Work/A.md", "second text"]]);
    expect((await readPassages(bobId)).map((row) => [row.path, row.body])).toEqual([["Work/A.md", "bob text"]]);
  });

  it("indexes no note whose copy is missing from the store, and has the next sync copy it again", async () => {
    await connect(aliceId, { "Work/A.md": "alpha text", "Work/B.md": "beta text" }, ["Work"]);
    await sync(aliceId);
    await createAccountNoteStorage(storage, SECRET, aliceId).deleteNote("Work/A.md");

    await index(null);

    expect((await readPassages(aliceId)).map((row) => [row.path, row.body])).toEqual([["Work/B.md", "beta text"]]);
    expect((await listNotes(database.db, aliceId, SECRET)).map((note) => note.path)).toEqual(["Work/B.md"]);
    const state = await database.db.execute<{ requested: boolean; synced_cursor: string | null }>(sql`
      SELECT sync_requested_at IS NOT NULL AS requested, synced_cursor FROM vault.sources WHERE user_id = ${aliceId}`);
    expect(state.rows).toEqual([{ requested: true, synced_cursor: null }]);

    await sync(aliceId);
    await index(null);

    expect((await readPassages(aliceId)).map((row) => [row.path, row.body])).toEqual([
      ["Work/A.md", "alpha text"],
      ["Work/B.md", "beta text"],
    ]);
  });

  it("asks for no full sync when a sync removed the missing copy's row meanwhile", async () => {
    await connect(aliceId, { "Work/A.md": "alpha text" }, ["Work"]);
    await sync(aliceId);
    const cursorBefore = await database.db.execute<{ synced_cursor: string | null }>(sql`SELECT synced_cursor FROM vault.sources WHERE user_id = ${aliceId}`);
    expect(cursorBefore.rows[0]?.synced_cursor).not.toBeNull();
    await createAccountNoteStorage(storage, SECRET, aliceId).deleteNote("Work/A.md");
    // The note left the source: a sync deletes the object, then the row, while the step is reading.
    const racing: FileStorage = {
      ...storage,
      get: async (key, range) => {
        await database.db.execute(sql`DELETE FROM vault.notes WHERE user_id = ${aliceId}`);
        return storage.get(key, range);
      },
    };
    const handlers = createVaultIndexJobHandlers({ storage: { storage: racing, keySecret: SECRET }, embedder: null });
    await runDueJobs(jobsContext(), { handlers, queues: [VAULT_INDEX_QUEUE], random: () => 0 });

    const state = await database.db.execute<{ requested: boolean; synced_cursor: string | null }>(sql`
      SELECT sync_requested_at IS NOT NULL AS requested, synced_cursor FROM vault.sources WHERE user_id = ${aliceId}`);
    expect(state.rows).toEqual([{ requested: false, synced_cursor: cursorBefore.rows[0]?.synced_cursor ?? null }]);
  });

  it("forgets a note row only while it holds the version the step read, and says whether one went", async () => {
    await connect(aliceId, { "Work/A.md": "alpha text" }, ["Work"]);
    await sync(aliceId);
    const [note] = await listNotes(database.db, aliceId, SECRET);
    expect(note?.path).toBe("Work/A.md");
    const version = note?.version ?? "";

    expect(await deleteNoteVersion(database.db, { userId: aliceId, path: "Work/A.md", version: "an older version" })).toBe(false);
    expect((await listNotes(database.db, aliceId, SECRET)).map((row) => row.path)).toEqual(["Work/A.md"]);
    expect(await deleteNoteVersion(database.db, { userId: aliceId, path: "Work/A.md", version })).toBe(true);
    expect(await deleteNoteVersion(database.db, { userId: aliceId, path: "Work/A.md", version })).toBe(false);
    expect(await listNotes(database.db, aliceId, SECRET)).toEqual([]);
  });

  it("re-embeds every note when the model changes, through the five-minute check", async () => {
    await connect(aliceId, { "Work/A.md": "alpha", "Work/B.md": "beta" }, ["Work"]);
    await sync(aliceId);
    await index(embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, modelId: "model-one" })));

    const second = fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, modelId: "model-two" });
    const handlers = createVaultIndexJobHandlers({ storage: { storage, keySecret: SECRET }, embedder: embedderFor(second) });
    clock.advance(5 * 60_000);
    await runDueJobs(jobsContext(), { handlers, queues: [VAULT_INDEX_CHECK_QUEUE, VAULT_INDEX_QUEUE], random: () => 0 });

    expect(second.calls.flat()).toEqual(["A\nalpha", "B\nbeta"]);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "model-two" })).toMatchObject({ notes: 2, indexed: 2 });
  });

  it("builds a keyword-only index without a model, and fills the vectors once a model is configured", async () => {
    await connect(aliceId, { "Work/A.md": "Treffen mit dem Kunden" }, ["Work"]);
    await sync(aliceId);
    await index(null);
    expect(await readPassages(aliceId)).toMatchObject([{ search_text: tokensOf(aliceId, "a treffen mit dem kunden"), has_vector: false }]);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "" })).toMatchObject({ notes: 1, indexed: 1 });

    const handlers = createVaultIndexJobHandlers({ storage: { storage, keySecret: SECRET }, embedder: embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS })) });
    clock.advance(5 * 60_000);
    await runDueJobs(jobsContext(), { handlers, queues: [VAULT_INDEX_CHECK_QUEUE, VAULT_INDEX_QUEUE], random: () => 0 });
    expect(await readPassages(aliceId)).toMatchObject([{ has_vector: true }]);
  });

  it("writes nothing when the model fails, shows the failure, and retries until it succeeds", async () => {
    await connect(aliceId, { "Work/A.md": "alpha" }, ["Work"]);
    await sync(aliceId);

    await index(embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, behaviour: "unavailable" })));

    expect(await readPassages(aliceId)).toEqual([]);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "fake-embedding-model" })).toMatchObject({
      indexed: 0,
      failure: { errorCode: "llm.unavailable", failedAt: T0 },
    });
    const retry = (await listJobs(database.db)).find((job) => job.queue === VAULT_INDEX_QUEUE && job.status === "pending");
    expect(retry?.runAt).toEqual(new Date(T0.getTime() + 300_000));

    clock.advance(300_000);
    await index(embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS })));
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "fake-embedding-model" })).toMatchObject({ indexed: 1, failure: null });
  });

  it("refuses vectors of another length than the column, as a failure the panel shows", async () => {
    await connect(aliceId, { "Work/A.md": "alpha" }, ["Work"]);
    await sync(aliceId);
    await index(embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, behaviour: "wrong-dimensions" })));
    expect((await getIndexProgress(database.db, { userId: aliceId, model: "fake-embedding-model" })).failure?.errorCode).toBe("llm.invalid_output");
  });

  it("gets through a vault with a model too slow for several notes at once", async () => {
    const paragraph = "word ".repeat(180);
    const files = Object.fromEntries(Array.from({ length: 6 }, (_, item) => [`Work/Note ${String(item)}.md`, `${paragraph}\n\n`.repeat(20)]));
    await connect(aliceId, files, ["Work"]);
    await sync(aliceId);
    const base = embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS }));
    const sizes: number[] = [];
    const slow: Embedder = {
      ...base,
      embedTexts: (request) => {
        sizes.push(request.values.length);
        return request.values.length > 20 ? Promise.resolve(err("llm.timeout")) : base.embedTexts(request);
      },
    };
    expect((await index(slow)).failed).toBe(0);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(64);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: base.modelId })).toMatchObject({ notes: 6, indexed: 6, failure: null });
  });

  it("gets a long note through a model that needs smaller calls, and the notes after it", async () => {
    await connect(aliceId, { "Work/A.md": `${"word ".repeat(180)}\n\n`.repeat(80), "Work/B.md": "short" }, ["Work"]);
    await sync(aliceId);
    const base = embedderFor(fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS }));
    const slow: Embedder = { ...base, embedTexts: (request) => (request.values.length > 10 ? Promise.resolve(err("llm.timeout")) : base.embedTexts(request)) };
    expect((await index(slow)).failed).toBe(0);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: base.modelId })).toMatchObject({ notes: 2, indexed: 2, passages: 81, failure: null });
  });

  it("indexes with a server that takes fewer texts a call than a step holds", async () => {
    await connect(aliceId, { "Work/A.md": `${"word ".repeat(180)}\n\n`.repeat(40), "Work/B.md": "short" }, ["Work"]);
    await sync(aliceId);
    const embedder = createEmbedder({
      model: openAiCompatibleEmbeddingModel({
        baseUrl: "http://model.test/v1",
        model: "bge-m3",
        fetch: async (input, init) => {
          const { input: texts } = (await new Request(input, init).json()) as { input: string[] };
          if (texts.length > 32) return Response.json({ message: "batch size > maximum allowed batch size 32" }, { status: 422 });
          const data = texts.map((text, item) => ({ object: "embedding", index: item, embedding: embedWords(text, EMBEDDING_DIMENSIONS) }));
          return Response.json({ object: "list", model: "bge-m3", data, usage: { prompt_tokens: 1, total_tokens: 1 } });
        },
      }),
      dimensions: EMBEDDING_DIMENSIONS,
      maxRetries: 0,
    });
    expect((await index(embedder)).failed).toBe(0);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: embedder.modelId })).toMatchObject({ notes: 2, indexed: 2, failure: null });
  });

  it("indexes with Workers AI, which reports no tokens, and records an estimate of them", async () => {
    await connect(aliceId, { "Work/A.md": "alpha text", "Work/B.md": "beta text" }, ["Work"]);
    await sync(aliceId);
    const binding: WorkersAiBinding = {
      run: (_model, input) => Promise.resolve({ data: (input as { text: string[] }).text.map((text) => embedWords(text, EMBEDDING_DIMENSIONS)) }),
    };
    const embedder = createIndexEmbedder({ kind: "workers-ai", binding, model: "@cf/baai/bge-m3" });
    expect((await index(embedder)).failed).toBe(0);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "@cf/baai/bge-m3" })).toMatchObject({ notes: 2, indexed: 2, failure: null });
    // "A\nalpha text" and "B\nbeta text": 23 characters, about 6 tokens.
    expect((await getSpend(jobsContext(), { provider: EMBEDDING_PROVIDER, period: "month", accountId: aliceId })).value.spent).toBe(6);
  });

  it("embeds a long note in calls of a bounded size", async () => {
    await connect(aliceId, { "Work/Long.md": `${"word ".repeat(180)}\n\n`.repeat(150) }, ["Work"]);
    await sync(aliceId);
    const model = fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, maxEmbeddingsPerCall: 1_000 });
    await index(embedderFor(model));
    expect(model.calls.map((call) => call.length)).toEqual([64, 64, 22]);
    expect((await readPassages(aliceId)).every((row) => row.has_vector)).toBe(true);
  });

  it("embeds each passage once when another index step is asked for in the middle of a chain", async () => {
    const files = Object.fromEntries(Array.from({ length: 12 }, (_, item) => [`Work/Note ${String(item).padStart(2, "0")}.md`, `text ${String(item)}`]));
    await connect(aliceId, files, ["Work"]);
    await sync(aliceId);
    const model = fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS });
    const base = embedderFor(model);
    let calls = 0;
    // The second call, a step of the chain, meets what the five-minute check does: a step of its own, run at once.
    const embedder: Embedder = {
      ...base,
      embedTexts: async (request) => {
        calls += 1;
        if (calls === 2) {
          await enqueueVaultIndex(jobsContext(), { userId: aliceId, origin: "vault.index-check" });
          await index(embedder, { maxNotes: 4 });
        }
        return base.embedTexts(request);
      },
    };

    await index(embedder, { maxNotes: 4 });

    expect(model.calls.flat()).toHaveLength(12);
    expect(new Set(model.calls.flat()).size).toBe(12);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: base.modelId })).toMatchObject({ notes: 12, indexed: 12 });
  });

  it("indexes a large vault in steps of at most the step's notes and one model call each", async () => {
    const files = Object.fromEntries(Array.from({ length: 95 }, (_, item) => [`Work/Note ${String(item).padStart(3, "0")}.md`, `text of note ${String(item)}`]));
    await connect(aliceId, files, ["Work"]);
    await sync(aliceId);
    const model = fakeEmbeddingModel({ dimensions: EMBEDDING_DIMENSIONS, maxEmbeddingsPerCall: 100 });

    await index(embedderFor(model), { maxNotes: 20 });

    expect(model.calls.map((call) => call.length)).toEqual([20, 20, 20, 20, 15]);
    expect(await getIndexProgress(database.db, { userId: aliceId, model: "fake-embedding-model" })).toMatchObject({ notes: 95, indexed: 95, passages: 95 });
  });
});
