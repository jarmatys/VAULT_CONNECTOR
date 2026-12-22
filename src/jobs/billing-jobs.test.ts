import { describe, expect, it } from "vitest";
import { selectBillingHandlers, selectBillingSchedules } from "./billing-jobs.ts";

describe("billing's jobs", () => {
  it("remind of ending access only where the plans are enforced", () => {
    expect(Object.keys(selectBillingSchedules({})).sort()).toEqual(["billing.access-reminders", "billing.expire-requests"]);
    expect(Object.keys(selectBillingSchedules({ PLAN_LIMITS: "unlimited" }))).toEqual(["billing.expire-requests"]);
  });

  it.each([{}, { PLAN_LIMITS: "unlimited" }])("have a handler for every schedule and no other with %o", (env) => {
    expect(Object.keys(selectBillingHandlers(env)).sort()).toEqual(Object.keys(selectBillingSchedules(env)).sort());
  });
});
