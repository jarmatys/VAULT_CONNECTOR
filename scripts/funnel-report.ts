// The cookieless funnel per day, for the operator: `npm run funnel -- --days=7` (default 1, today). Read only; it
// connects with DATABASE_URL, as the app does, and prints one row per day.
import { formatFunnelDays, getFunnelDays } from "@softure-ai/analytics/server";
import { systemClock } from "@softure-ai/core";
import { createDatabase } from "@softure-ai/db";
import config from "../softure.config.ts";
import { FUNNEL_USAGE, readFunnelDays } from "./funnel-args.ts";

async function main(): Promise<number> {
  const days = readFunnelDays(process.argv.slice(2));
  if (days === null) {
    console.error(FUNNEL_USAGE);
    return 2;
  }
  if (config.database === null) throw new Error("funnel-report: softure.config.ts has no database");
  const database = await createDatabase(config.database.url, { max: 1 });
  try {
    console.log(formatFunnelDays(await getFunnelDays({ db: database.db, clock: systemClock, config }, { days })));
    return 0;
  } finally {
    await database.close();
  }
}

process.exitCode = await main();
