// Billing's daily jobs this instance runs: the access reminders only where access is sold. An unlimited (self-hosted)
// instance (`PLAN_LIMITS=unlimited`) has no plan screen to send anyone to, and its accounts never lose access. The
// schedules and the handlers name the same queues: the jobs runner refuses a handler without a queue.
import { billingJobSchedules, createBillingJobHandlers } from "@softure-ai/billing/jobs";
import type { JobHandlers } from "@softure-ai/jobs";
import { isPlanLimited } from "../lib/plans.ts";

type Environment = Readonly<Record<string, string | undefined>>;

const REMINDER_QUEUE = "billing.access-reminders";

export function selectBillingSchedules(env: Environment): Partial<typeof billingJobSchedules> {
  return dropReminders(billingJobSchedules, env);
}

/** The handlers of those queues: billing's reminder mail in the package's own words, and the invoice request expiry. */
export function selectBillingHandlers(env: Environment): JobHandlers {
  return dropReminders(createBillingJobHandlers(), env);
}

function dropReminders<T extends object>(entries: T, env: Environment): Partial<T> {
  if (isPlanLimited(env)) return entries;
  return Object.fromEntries(Object.entries(entries).filter(([queue]) => queue !== REMINDER_QUEUE)) as Partial<T>;
}
