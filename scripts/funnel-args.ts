// The arguments of `npm run funnel`: `--days=<n>` within the window the analytics module reads (1 to MAX_REPORT_DAYS),
// checked here so a day count out of range prints the usage instead of a stack trace.
import { MAX_REPORT_DAYS } from "@softure-ai/analytics/server";

export const FUNNEL_USAGE = `usage: npm run funnel -- [--days=<1..${String(MAX_REPORT_DAYS)}>]`;

/** The number of days to report (1 without arguments), or null for arguments the command does not take. */
export function readFunnelDays(argv: readonly string[]): number | null {
  if (argv.length === 0) return 1;
  const match = argv.length === 1 ? /^--days=(\d+)$/.exec(argv[0] ?? "") : null;
  if (match === null) return null;
  const days = Number(match[1]);
  return days >= 1 && days <= MAX_REPORT_DAYS ? days : null;
}
