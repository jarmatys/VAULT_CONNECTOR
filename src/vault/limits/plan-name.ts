// The account's plan in words, the same in the panel and the status tool: the paid plan's name, else its state.
import { isPlanLimited } from "../../lib/plans.ts";
import { en } from "../../messages/en.ts";
import type { AccountLimits } from "./account-limits.ts";

const PLAN_NAMES: Readonly<Record<string, string>> = en.plans;

type Environment = Readonly<Record<string, string | undefined>>;

export function describePlanName(account: Pick<AccountLimits, "status" | "planId">, env: Environment = process.env): string {
  // Billing still counts a trial on an unlimited (self-hosted) instance, where nothing ends with it.
  if (!isPlanLimited(env)) return en.status.planNames.unlimited;
  if (account.status === "paid" && account.planId !== null) return PLAN_NAMES[account.planId] ?? en.status.planNames.paid;
  return en.status.planNames[account.status];
}
