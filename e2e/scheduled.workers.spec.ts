// The Cron Trigger's entry on workerd (worker.ts `scheduled`), which no request reaches: one tick through wrangler
// dev's trigger route makes every schedule of the app due and runs its job to the end. Workers only
// (playwright.workers.config.ts); it runs after every other spec, since a tick takes the whole app's jobs.
import { expect, test } from "@softure-ai/testing/playwright";
import config from "../softure.config.ts";
import { openAccountsDatabase } from "./accounts.ts";

/** Miniflare's route that runs the Worker's `scheduled` handler once. */
const SCHEDULED_ROUTE = "/cdn-cgi/handler/scheduled";

const jobsOptions = config.modules.find((module) => module.id === "jobs")?.options as { schedules: Record<string, unknown> } | undefined;
const scheduledQueues = Object.keys(jobsOptions?.schedules ?? {}).sort();

test("the Cron Trigger runs every scheduled job to the end", async ({ request }) => {
  expect(scheduledQueues.length).toBeGreaterThan(5);
  const db = await openAccountsDatabase();
  try {
    const [before] = await db.query<{ id: string }>("SELECT coalesce(max(id), 0)::text AS id FROM jobs.jobs");
    await db.query("DELETE FROM jobs.schedules");
    await expect
      .poll(
        async () => {
          const response = await request.get(SCHEDULED_ROUTE);
          expect(response.status()).toBe(200);
          const rows = await db.query<{ queue: string }>("SELECT DISTINCT queue FROM jobs.jobs WHERE id > $1 AND status = 'succeeded' ORDER BY queue", [before?.id ?? "0"]);
          const succeeded = new Set(rows.map((row) => row.queue));
          return scheduledQueues.filter((queue) => !succeeded.has(queue));
        },
        { timeout: 25_000 },
      )
      .toEqual([]);
  } finally {
    await db.close();
  }
});
