// Picking shared folders: the minimal set, which note paths a pick shares, and the store on a test database (a pick
// outside the tree refused, replacing and clearing, another account untouched, picks gone with the source or a new
// repository).
import { auth } from "@softure-ai/auth";
import { createTestAccount } from "@softure-ai/auth/testing";
import type { TestDatabase } from "@softure-ai/db/testing";
import { createVaultTestDatabase } from "../testing/test-database.ts";
import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { vault } from "../module.ts";
import { deleteSource, findSource, saveGithubSource, saveS3Source } from "../sources/store.ts";
import { isPathShared, listSharedFolders, MAX_SHARED_FOLDERS, normalizeFolderPicks, saveSharedFolders } from "./shared-folders.ts";

const KNOWN = new Set(["Work", "Work/Clients", "Personal", "Personal/Health", "Archive"]);
const NOTES = { id: 501, fullName: "alice/notes", defaultBranch: "main" };
const T0 = new Date("2026-11-17T12:00:00Z");
const T1 = new Date("2026-11-17T13:00:00Z");
// Stands in for a sealed key pair (its shape only): the store keeps the text as it is and never opens it.
const SEALED_STAND_IN = "v1.fictional.nonce.cipher";

describe("a pick", () => {
  it("keeps the minimal set: duplicates and folders under a picked folder dropped, sorted", () => {
    expect(normalizeFolderPicks(["Work/Clients", "Personal", "Work", "Personal", "Workshop"])).toEqual(["Personal", "Work", "Workshop"]);
    expect(normalizeFolderPicks([])).toEqual([]);
  });

  it("shares notes inside a picked folder at any depth, and nothing else", () => {
    const picked = ["Work", "Personal/Health"];
    expect(isPathShared("Work/Plan.md", picked)).toBe(true);
    expect(isPathShared("Work/Clients/Acme/Notes.md", picked)).toBe(true);
    expect(isPathShared("Personal/Health/Doctor.md", picked)).toBe(true);
    expect(isPathShared("Personal/Diary.md", picked)).toBe(false);
    expect(isPathShared("Workshop/Tools.md", picked)).toBe(false);
    expect(isPathShared("Work.md", picked)).toBe(false);
    expect(isPathShared("Inbox.md", picked)).toBe(false);
    expect(isPathShared("Work/.drafts/Secret.md", picked)).toBe(false);
    expect(isPathShared("Work/Board.excalidraw.md", picked)).toBe(false);
    expect(isPathShared("Work/photo.png", picked)).toBe(false);
    expect(isPathShared("Work/Plan.md", [])).toBe(false);
  });
});

describe("the shared folders store", () => {
  let database: TestDatabase;
  let aliceId: string;
  let bobId: string;

  beforeEach(async () => {
    database = await createVaultTestDatabase([auth(), vault()]);
    aliceId = (await createTestAccount(database.db, { email: "alice@example.com", password: "a long test password" })).id;
    bobId = (await createTestAccount(database.db, { email: "bob@example.com", password: "a long test password" })).id;
    for (const userId of [aliceId, bobId]) {
      await saveGithubSource(database.db, { userId, installationId: 7, githubUserId: 1001, repository: NOTES, now: T0 });
    }
  });

  afterEach(async () => {
    await database.close();
  });

  function save(userId: string, paths: string[], now = T0) {
    return saveSharedFolders(database.db, { userId, paths, knownFolders: KNOWN, now });
  }

  it("starts empty, saves exactly the picked set, and keeps a kept folder's first pick time", async () => {
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);

    expect(await save(aliceId, ["Work", "Personal/Health", "Work/Clients"])).toEqual({ ok: true, value: ["Personal/Health", "Work"] });
    expect(await save(aliceId, ["Work", "Archive"], T1)).toEqual({ ok: true, value: ["Archive", "Work"] });

    expect(await listSharedFolders(database.db, aliceId)).toEqual([
      { path: "Archive", pickedAt: T1 },
      { path: "Work", pickedAt: T0 },
    ]);
  });

  it("unticking everything shares nothing", async () => {
    await save(aliceId, ["Work"]);
    expect(await save(aliceId, [])).toEqual({ ok: true, value: [] });
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);
  });

  it("refuses a path that is not a folder of the tree, and changes nothing", async () => {
    await save(aliceId, ["Work"]);
    for (const crafted of ["Secret", "../bob", "/Work", "Work/", ".obsidian", "Work/../Personal", ""]) {
      expect(await save(aliceId, ["Archive", crafted])).toEqual({ ok: false, error: "vault.folder_unknown" });
    }
    expect((await listSharedFolders(database.db, aliceId)).map((folder) => folder.path)).toEqual(["Work"]);
  });

  it("refuses more folders than an account may share, counted without those a picked folder covers, and changes nothing", async () => {
    await save(aliceId, ["Work"]);
    const folders = Array.from({ length: MAX_SHARED_FOLDERS + 1 }, (_, item) => `Folder ${String(item)}`);
    const known = new Set(["All", ...folders, ...folders.map((folder) => `All/${folder}`)]);
    const pickAll = (paths: string[]) => saveSharedFolders(database.db, { userId: aliceId, paths, knownFolders: known, now: T1 });
    expect(await pickAll(folders)).toEqual({ ok: false, error: "vault.folder_too_many" });
    expect((await listSharedFolders(database.db, aliceId)).map((folder) => folder.path)).toEqual(["Work"]);
    expect(await pickAll(["All", ...folders.map((folder) => `All/${folder}`)])).toEqual({ ok: true, value: ["All"] });
    expect((await pickAll(folders.slice(1))).ok).toBe(true);
  });

  it("refuses picks read from a source that was replaced since, and changes nothing", async () => {
    await save(aliceId, ["Work"]);
    const readFrom = (await findSource(database.db, aliceId))?.connectedAt;
    expect(readFrom).toEqual(T0);
    await saveGithubSource(database.db, { userId: aliceId, installationId: 7, githubUserId: 1001, repository: { id: 502, fullName: "alice/other", defaultBranch: "main" }, now: T1 });

    const stale = await saveSharedFolders(database.db, { userId: aliceId, paths: ["Archive"], knownFolders: KNOWN, now: T1, sourceConnectedAt: T0 });
    expect(stale).toEqual({ ok: false, error: "vault.folder_unknown" });
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);

    const fresh = await saveSharedFolders(database.db, { userId: aliceId, paths: ["Archive"], knownFolders: KNOWN, now: T1, sourceConnectedAt: T1 });
    expect(fresh).toEqual({ ok: true, value: ["Archive"] });
  });

  it("leaves another account's picks untouched", async () => {
    await save(bobId, ["Personal"]);
    await save(aliceId, ["Work"]);
    await save(aliceId, []);
    expect((await listSharedFolders(database.db, bobId)).map((folder) => folder.path)).toEqual(["Personal"]);
  });

  it("refuses a pick without a source, and forgets the picks when the source goes or the repository changes", async () => {
    await save(aliceId, ["Work"]);
    await saveGithubSource(database.db, { userId: aliceId, installationId: 8, githubUserId: 1001, repository: NOTES, now: T1 });
    expect((await listSharedFolders(database.db, aliceId)).map((folder) => folder.path)).toEqual(["Work"]);

    await saveGithubSource(database.db, { userId: aliceId, installationId: 8, githubUserId: 1001, repository: { ...NOTES, id: 777, fullName: "alice/other" }, now: T1 });
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);

    await save(aliceId, ["Work"]);
    await deleteSource(database.db, aliceId);
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);
    expect(await save(aliceId, ["Work"])).toEqual({ ok: false, error: "vault.folder_no_source" });
  });

  it("keeps the picks and the source when replacing the source fails half way", async () => {
    await save(aliceId, ["Work"]);
    const badLocation = { endpoint: "https://s3.example.com/", region: "Not A Region", bucket: "notes", prefix: "" };

    await expect(saveS3Source(database.db, { userId: aliceId, location: badLocation, sealedCredentials: SEALED_STAND_IN, now: T1 })).rejects.toThrow();

    expect((await listSharedFolders(database.db, aliceId)).map((folder) => folder.path)).toEqual(["Work"]);
    expect(await findSource(database.db, aliceId)).toMatchObject({ kind: "github", repositoryId: 501 });
  });

  it("replaces a source of another kind with its own fields only, and clears the picks", async () => {
    await save(aliceId, ["Work"]);
    const location = { endpoint: "https://s3.example.com/", region: "eu-west-1", bucket: "notes", prefix: "Vault" };

    const saved = await saveS3Source(database.db, { userId: aliceId, location, sealedCredentials: SEALED_STAND_IN, now: T1 });

    expect(saved).toMatchObject({ kind: "s3", status: "connected", endpoint: "https://s3.example.com/", region: "eu-west-1", bucket: "notes", prefix: "Vault", connectedAt: T1 });
    const row = await database.db.execute<{ github_installation_id: number | null; repository_full_name: string | null }>(sql`
      SELECT github_installation_id, repository_full_name FROM vault.sources WHERE user_id = ${aliceId}`);
    expect(row.rows).toEqual([{ github_installation_id: null, repository_full_name: null }]);
    expect(await listSharedFolders(database.db, aliceId)).toEqual([]);
  });

  it("holds the path rules in the database too", async () => {
    const source = await database.db.execute<{ id: string }>(sql`SELECT id FROM vault.sources WHERE user_id = ${aliceId}`);
    const sourceId = source.rows[0]?.id ?? "";
    for (const path of [".obsidian", "Work/.trash", "/Work", "Work/", "Work//Clients", ""]) {
      await expect(
        database.db.execute(sql`INSERT INTO vault.shared_folders (user_id, source_id, path, picked_at) VALUES (${aliceId}, ${sourceId}, ${path}, now())`),
      ).rejects.toThrow();
    }
  });
});
