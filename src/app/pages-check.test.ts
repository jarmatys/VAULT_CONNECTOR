// Every private page checks the session itself (auth 0.2.25, issue SOFTURE/AI#1535). The proxy's guard sees only that a
// session cookie exists, and a `requireUser()` in a layout does not protect the pages under it, since Next can render a
// page without its layout. A page either calls `requireUser` / `requireRole` or is a package page that checks inside.
import { findUncheckedPages } from "@softure-ai/auth/testing";
import { describe, expect, it } from "vitest";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ADMIN_PATH, PANEL_PATH } from "../panel-paths.ts";

const APP_DIR = import.meta.dirname;
const PROTECTED_PATHS = [PANEL_PATH, ADMIN_PATH];
/** Package pages that check the session or the role themselves before they render. */
const CHECKED_COMPONENTS = ["PaymentPage", "BillingAdminPage", "ChangePasswordPage", "JobsPage", "AlertsPage"];

describe("private pages", () => {
  it("every panel and admin page checks the session or the role itself", () => {
    expect(findUncheckedPages({ appDir: APP_DIR, protect: PROTECTED_PATHS, checkedComponents: CHECKED_COMPONENTS })).toEqual(
      [],
    );
  });

  it("finds the package pages when they are not named as checking, so the walk reaches both route groups", () => {
    expect(findUncheckedPages({ appDir: APP_DIR, protect: PROTECTED_PATHS }).map((page) => page.route)).toEqual([
      "/admin/alerts",
      "/admin/billing",
      "/admin/jobs",
      "/panel/billing",
      "/panel/password",
    ]);
  });
});

// A server action answers a request of its own, whatever page it was written for, so each one checks the session first.
describe("private server actions and routes", () => {
  const files = [...globSync("(panel)/**/actions.ts", { cwd: APP_DIR }), ...globSync("(panel)/panel/**/route.ts", { cwd: APP_DIR })].sort();
  const entries = files.flatMap((file) =>
    readFileSync(join(APP_DIR, file), "utf8")
      .split(/^export (?=async function)/m)
      .slice(1)
      .map((source) => ({ name: `${file}: ${/function (\w+)/.exec(source)?.[1] ?? "?"}`, firstAwait: /\bawait (\w+)/.exec(source)?.[1] })),
  );

  it("are found in every group of the panel", () => {
    expect(files).toHaveLength(10);
    expect(entries.length).toBeGreaterThanOrEqual(files.length);
  });

  it.each(entries)("$name checks the session before anything else", ({ firstAwait }) => {
    expect(firstAwait).toBe("requireUser");
  });
});
