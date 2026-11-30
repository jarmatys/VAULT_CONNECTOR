import { MAX_REPORT_DAYS } from "@softure-ai/analytics/server";
import { describe, expect, it } from "vitest";
import { FUNNEL_USAGE, readFunnelDays } from "./funnel-args.ts";

describe("readFunnelDays", () => {
  it("reports today alone without arguments", () => {
    expect(readFunnelDays([])).toBe(1);
  });

  it("takes the first and the last day count the report reads", () => {
    expect(readFunnelDays(["--days=1"])).toBe(1);
    expect(readFunnelDays(["--days=7"])).toBe(7);
    expect(readFunnelDays([`--days=${String(MAX_REPORT_DAYS)}`])).toBe(3660);
  });

  it("refuses a day count outside the report's window instead of letting the report throw", () => {
    expect(readFunnelDays(["--days=0"])).toBeNull();
    expect(readFunnelDays([`--days=${String(MAX_REPORT_DAYS + 1)}`])).toBeNull();
    expect(readFunnelDays(["--days=9999"])).toBeNull();
  });

  it("refuses other arguments", () => {
    expect(readFunnelDays(["--days=-1"])).toBeNull();
    expect(readFunnelDays(["--days=1.5"])).toBeNull();
    expect(readFunnelDays(["--days="])).toBeNull();
    expect(readFunnelDays(["--days=7", "--days=8"])).toBeNull();
    expect(readFunnelDays(["7"])).toBeNull();
  });

  it("names the window in the usage", () => {
    expect(FUNNEL_USAGE).toBe("usage: npm run funnel -- [--days=<1..3660>]");
  });
});
