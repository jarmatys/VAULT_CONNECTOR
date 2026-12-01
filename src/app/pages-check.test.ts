// Every private page checks the session itself (auth 0.2.25, issue SOFTURE/AI#1535). The proxy's guard sees only that a
// session cookie exists, and a `requireUser()` in a layout does not protect the pages under it, since Next can render a
// page without its layout. A page either calls `requireUser` / `requireRole` or is a package page that checks inside.
import { findUncheckedPages } from "@softure-ai/auth/testing";
import { describe, expect, it } from "vitest";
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
