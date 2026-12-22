import { describe, expect, it } from "vitest";
import { en } from "../../messages/en.ts";
import { describePlanName } from "./plan-name.ts";

describe("the plan in words", () => {
  it("is the paid plan's name, else the account's state", () => {
    expect(describePlanName({ status: "paid", planId: "monthly" }, {})).toBe(en.plans.monthly);
    expect(describePlanName({ status: "paid", planId: null }, {})).toBe(en.status.planNames.paid);
    expect(describePlanName({ status: "trial", planId: null }, {})).toBe(en.status.planNames.trial);
    expect(describePlanName({ status: "read_only", planId: null }, {})).toBe(en.status.planNames.read_only);
  });

  it("never says that access ended on an unlimited instance", () => {
    for (const status of ["trial", "read_only"] as const) {
      expect(describePlanName({ status, planId: null }, { PLAN_LIMITS: "unlimited" })).toBe("No plan limits");
    }
  });
});
