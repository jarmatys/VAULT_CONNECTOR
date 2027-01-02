// Judges the weekly CI usage report (`ci-usage.json` of @softure-ai/ci-usage, schema version 1) against a limit of
// minutes a week: `node scripts/ci-usage-limit.ts <ci-usage.json> <minutes a week>`. Prints the finding as Markdown and,
// in a workflow, sets the step output `exceeded`. No dependency, so its job needs no `npm ci`. A report over the limit is
// a finding, not a failure: the exit code is 1 only when the report or the limit cannot be read.
import { appendFileSync, readFileSync } from "node:fs";

const SCHEMA_VERSION = 1;
const DAYS_IN_WEEK = 7;
const TOP_JOBS = 5;

interface JobUsage {
  workflow: string;
  job: string;
  runner: string;
  count: number;
  minutes: number;
}

export interface UsageReport {
  from: string;
  to: string;
  days: number;
  partial: boolean;
  minutes: number;
  jobs: JobUsage[];
}

export interface UsageVerdict {
  exceeded: boolean;
  /** The weekly limit scaled to the length of the report's period. */
  limit: number;
  markdown: string;
}

type Fields = Record<string, unknown>;

function readObject(value: unknown, name: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`CI usage report: ${name} is not an object`);
  return value as Fields;
}

function readList(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`CI usage report: ${name} is not a list`);
  return value;
}

function readText(value: unknown, name: string): string {
  if (typeof value !== "string") throw new Error(`CI usage report: ${name} is not a text`);
  return value;
}

function readCount(value: unknown, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw new Error(`CI usage report: ${name} is not a number of 0 or more`);
  return value;
}

/** Narrows the report's JSON to what the verdict needs; throws on another schema version or a missing field. */
export function readUsageReport(data: unknown): UsageReport {
  const report = readObject(data, "the report");
  if (report.schemaVersion !== SCHEMA_VERSION) throw new Error(`CI usage report: schema version ${String(report.schemaVersion)} instead of ${String(SCHEMA_VERSION)}`);
  const period = readObject(report.period, "period");
  const days = readCount(period.days, "period.days");
  if (days === 0) throw new Error("CI usage report: period.days is 0");
  const jobs = readList(report.repositories, "repositories").flatMap((repository) =>
    readList(readObject(repository, "repository").byWorkflow, "byWorkflow").flatMap((entry) => {
      const workflow = readObject(entry, "workflow");
      return readList(workflow.byJob, "byJob").map((item) => {
        const job = readObject(item, "job");
        return {
          workflow: readText(workflow.name, "workflow.name"),
          job: readText(job.name, "job.name"),
          runner: readText(job.runner, "job.runner"),
          count: readCount(job.count, "job.count"),
          minutes: readCount(job.minutes, "job.minutes"),
        };
      });
    }),
  );
  return {
    from: readText(period.from, "period.from"),
    to: readText(period.to, "period.to"),
    days,
    partial: report.partial === true,
    minutes: readCount(readObject(report.totals, "totals").minutes, "totals.minutes"),
    jobs,
  };
}

/** The limit in minutes a week from the command line: a whole number above 0, or null. */
export function readWeeklyLimit(text: string | undefined): number | null {
  return text !== undefined && /^[1-9]\d{0,6}$/.test(text) ? Number(text) : null;
}

/** Compares the report with the weekly limit; a total equal to the limit is still within it. */
export function judgeUsage(report: UsageReport, weeklyLimit: number): UsageVerdict {
  const limit = Math.round((weeklyLimit * report.days) / DAYS_IN_WEEK);
  const exceeded = report.minutes > limit;
  const top = [...report.jobs].sort((a, b) => b.minutes - a.minutes).slice(0, TOP_JOBS);
  const lines = [
    `CI used **${String(report.minutes)} minutes** from ${report.from.slice(0, 10)} to ${report.to.slice(0, 10)} (${String(report.days)} days), ${exceeded ? "over" : "within"} the limit of ${String(limit)} (${String(weeklyLimit)} a week).`,
  ];
  if (report.partial) lines.push("", "The report is partial: the real total is higher.");
  if (top.length > 0) {
    lines.push("", "| Workflow | Job | Runner | Count | Minutes |", "| --- | --- | --- | --- | --- |");
    for (const job of top) lines.push(`| ${job.workflow} | ${job.job} | \`${job.runner}\` | ${String(job.count)} | ${String(job.minutes)} |`);
  }
  return { exceeded, limit, markdown: lines.join("\n") };
}

function main(argv: readonly string[]): number {
  const [path, limitText] = argv;
  const weeklyLimit = readWeeklyLimit(limitText);
  if (path === undefined || weeklyLimit === null) {
    console.error("usage: node scripts/ci-usage-limit.ts <ci-usage.json> <minutes a week>");
    return 1;
  }
  const verdict = judgeUsage(readUsageReport(JSON.parse(readFileSync(path, "utf8"))), weeklyLimit);
  console.log(verdict.markdown);
  const output = process.env.GITHUB_OUTPUT;
  if (output) appendFileSync(output, `exceeded=${String(verdict.exceeded)}\n`);
  return 0;
}

if (import.meta.main) process.exitCode = main(process.argv.slice(2));
