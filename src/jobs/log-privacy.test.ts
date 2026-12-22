// What a failure may leave in the logs: the privacy policy promises that they never hold a note's text, and a failed
// query's error message holds its values.
import { ok } from "@softure-ai/core";
import { defineJobHandler } from "@softure-ai/jobs";
import { enqueueJob } from "@softure-ai/jobs/server";
import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import config from "../../softure.config.ts";
import { onRequestError } from "../instrumentation.ts";
import { VAULT_INDEX_QUEUE } from "../vault/index/index-queues.ts";
import { VAULT_SYNC_QUEUE } from "../vault/sync/sync-queues.ts";
import { createVaultTestDatabase, type TestDatabase } from "../vault/testing/test-database.ts";
import { runVaultJobsNow } from "./vault-kick.ts";

const NOTE_TEXT = "a private sentence of a note";

let database: TestDatabase;
let lines: string[];

beforeEach(async () => {
  database = await createVaultTestDatabase(config.modules);
  lines = [];
  for (const method of ["log", "info", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...values: unknown[]) => {
      lines.push(values.map((value) => (value instanceof Error ? `${value.message} ${value.stack ?? ""}` : JSON.stringify(value))).join(" "));
    });
  }
});

afterEach(async () => {
  vi.restoreAllMocks();
  await database.close();
});

/** A query the database refuses, with the note's text among its values. */
const failingQuery = () => database.db.execute(sql`INSERT INTO vault.passages (body) VALUES (${NOTE_TEXT})`);

describe("the logs of a failed query", () => {
  it("name the failure of a vault job without the note's text", async () => {
    await enqueueJob({ db: database.db, clock: { now: () => new Date() }, config }, { queue: VAULT_INDEX_QUEUE, payload: {}, origin: "test" });
    const handlers = {
      [VAULT_SYNC_QUEUE]: defineJobHandler({ payload: z.object({}), run: () => Promise.resolve(ok()) }),
      [VAULT_INDEX_QUEUE]: defineJobHandler({
        payload: z.object({}),
        run: async () => {
          await failingQuery();
          return ok();
        },
      }),
    };
    await runVaultJobsNow({ db: database.db, config, handlers, budgetMs: 5_000 });
    const text = lines.join("\n");
    expect(text).toContain(VAULT_INDEX_QUEUE);
    expect(text).toContain("23502");
    expect(text).not.toContain(NOTE_TEXT);
  });

  it("name the failure of a request without the values", async () => {
    const error: unknown = await failingQuery().catch((reason: unknown) => reason);
    expect(String(error)).toContain(NOTE_TEXT);
    onRequestError(error, { path: "/panel/connectors", method: "POST", headers: {} }, { routerKind: "App Router", routePath: "/panel/connectors", routeType: "action", renderSource: "react-server-components", revalidateReason: undefined });
    const text = lines.join("\n");
    expect(text).toContain("23502");
    expect(text).not.toContain(NOTE_TEXT);
  });
});
