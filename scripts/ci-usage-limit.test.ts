import { describe, expect, it } from "vitest";
import { judgeUsage, readUsageReport, readWeeklyLimit } from "./ci-usage-limit.ts";

const job = (name: string, minutes: number) => ({ name, runner: "ubuntu-latest", count: 2, minutes });

function buildReport(minutes: number, options: { days?: number; partial?: boolean } = {}) {
  return {
    schemaVersion: 1,
    period: { from: "2026-12-21T17:03:02.478Z", to: "2026-12-28T17:03:02.478Z", days: options.days ?? 7 },
    partial: options.partial ?? false,
    totals: { minutes },
    repositories: [
      { byWorkflow: [{ name: "checks", byJob: [job("doctor", 1), job("unit", 90)] }, { name: "e2e", byJob: [job("node", 40), job("workers", 50), job("dry run", 30), job("compose", 20)] }] },
    ],
  };
}

describe("the weekly CI usage limit", () => {
  it("is exceeded only above the limit, not at it", () => {
    expect(judgeUsage(readUsageReport(buildReport(300)), 300).exceeded).toBe(false);
    expect(judgeUsage(readUsageReport(buildReport(301)), 300).exceeded).toBe(true);
  });

  it("scales with the length of the reported period", () => {
    const verdict = judgeUsage(readUsageReport(buildReport(500, { days: 14 })), 300);
    expect(verdict.limit).toBe(600);
    expect(verdict.exceeded).toBe(false);
  });

  it("names the total, the limit and the five heaviest jobs, heaviest first", () => {
    const { markdown } = judgeUsage(readUsageReport(buildReport(495)), 300);
    expect(markdown).toContain("**495 minutes** from 2026-12-21 to 2026-12-28 (7 days), over the limit of 300 (300 a week).");
    expect(markdown.split("\n").filter((line) => line.includes("ubuntu-latest"))).toEqual([
      "| checks | unit | `ubuntu-latest` | 2 | 90 |",
      "| e2e | workers | `ubuntu-latest` | 2 | 50 |",
      "| e2e | node | `ubuntu-latest` | 2 | 40 |",
      "| e2e | dry run | `ubuntu-latest` | 2 | 30 |",
      "| e2e | compose | `ubuntu-latest` | 2 | 20 |",
    ]);
    expect(markdown).not.toContain("partial");
  });

  it("says when the report is partial", () => {
    expect(judgeUsage(readUsageReport(buildReport(10, { partial: true })), 300).markdown).toContain("The report is partial: the real total is higher.");
  });

  it("judges a period without any run", () => {
    const report = { ...buildReport(0), repositories: [] };
    expect(judgeUsage(readUsageReport(report), 300)).toEqual({
      exceeded: false,
      limit: 300,
      markdown: "CI used **0 minutes** from 2026-12-21 to 2026-12-28 (7 days), within the limit of 300 (300 a week).",
    });
  });

  it("refuses a report it cannot read instead of calling it within the limit", () => {
    expect(() => readUsageReport({ ...buildReport(1), schemaVersion: 2 })).toThrow("schema version 2 instead of 1");
    expect(() => readUsageReport({ ...buildReport(1), totals: {} })).toThrow("totals.minutes");
    expect(() => readUsageReport(buildReport(1, { days: 0 }))).toThrow("period.days is 0");
    expect(() => readUsageReport(null)).toThrow("the report is not an object");
  });

  it("takes a whole number of minutes above zero as the limit", () => {
    expect(readWeeklyLimit("300")).toBe(300);
    for (const text of [undefined, "", "0", "-5", "1.5", "many"]) expect(readWeeklyLimit(text)).toBeNull();
  });
});
