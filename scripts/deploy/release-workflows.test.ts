// Guards on the release path (VC-4): the workflows that hold production secrets, their pins to SOFTURE/AI, and the
// agreement between the secrets the Worker requires and the secrets the release passes. Text checks, since GitHub reads
// these files as they are.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { parseJsonc, readRequiredSecrets } from "./wrangler.ts";

const ROOT = join(import.meta.dirname, "../..");
const WORKFLOWS = join(ROOT, ".github/workflows");
const readWorkflow = (name: string): string => readFileSync(join(WORKFLOWS, name), "utf8");
const workflowNames = readdirSync(WORKFLOWS).filter((name) => name.endsWith(".yml"));

/** The commit of SOFTURE/AI's release tag deploy@0.7.25 (git ls-remote https://github.com/SOFTURE/AI 'refs/tags/deploy@0.7.25^{}'). */
const SOFTURE_PIN = "ceec3b9274474c1c1daac072e5f232ad5f9fe82c";
const DEPLOY_CLI_VERSION = "0.7.25";

/** The commit of SOFTURE/AI that last changed its reusable ci-usage workflow (CLI @softure-ai/ci-usage 0.1.3, close-issue). */
const CI_USAGE_PIN = "54df49ac594edffbdb51e88822a62133139dbf0c";
const CI_USAGE_WORKFLOW = "SOFTURE/AI/.github/workflows/ci-usage.yml";

/** The workflows that hold production secrets or write releases. */
const PRODUCTION_WORKFLOWS = ["release.yml", "auto-release.yml", "backup.yml", "backup-verify.yml"];

describe("the release workflows", () => {
  it("exist, deploy from release.yml and cut releases from auto-release.yml", () => {
    expect(workflowNames).toEqual(expect.arrayContaining([...PRODUCTION_WORKFLOWS, "e2e.yml"]));
    expect(workflowNames).not.toContain("deploy-dry-run.yml");
    expect(readWorkflow("auto-release.yml")).toContain("deploy-workflow: release.yml");
    expect(readWorkflow("release.yml")).toMatch(/release:\n\s+types: \[published\]/);
  });

  it("call SOFTURE/AI only at a pinned commit, never at a moving ref", () => {
    for (const name of workflowNames) {
      for (const match of readWorkflow(name).matchAll(/uses: (SOFTURE\/AI\/[^@\s]+)@(\S+)/g)) {
        const pin = match[1] === CI_USAGE_WORKFLOW ? CI_USAGE_PIN : SOFTURE_PIN;
        expect(`${name}: ${match[2] ?? ""}`).toBe(`${name}: ${pin}`);
      }
    }
  });

  it("test the tag a release deploys with the e2e suites and the dry run before the deploy job", () => {
    const release = readWorkflow("release.yml");
    expect(release).toMatch(/ {2}e2e:\n {4}uses: \.\/\.github\/workflows\/e2e\.yml\n {4}with:\n {6}ref: \$\{\{ github\.event\.release\.tag_name \|\| inputs\.tag \}\}\n/);
    expect(release).toMatch(/ {2}deploy:\n {4}needs: e2e\n/);
    expect(readWorkflow("e2e.yml")).toMatch(/workflow_call:\n {4}inputs:\n {6}ref:/);
  });

  it("run the e2e suites, the dry run and the self-hosted stack on pull requests only, never again on master", () => {
    for (const name of ["e2e.yml", "self-host.yml"]) {
      const text = readWorkflow(name);
      expect(text, name).not.toMatch(/^ {2}push:/m);
      expect(text, name).toMatch(/^ {2}pull_request:\n/m);
    }
    const checks = readWorkflow("checks.yml");
    expect(checks).toMatch(/push:\n {4}branches: \[master\]/);
    expect(checks).toContain("gitleaks");
    expect(checks).not.toContain("playwright");
  });

  it("run the context/ doctor in its own job context-doctor, unconditionally, with the installed skills version", () => {
    const checks = readWorkflow("checks.yml");
    const job = /\n {2}context-doctor:\n((?: {4}.*\n|\n)+?)(?=\n {2}\S|$)/.exec(checks)?.[1] ?? "";
    expect(job).toContain("    name: context-doctor\n");
    expect(job).toContain("    runs-on: ubuntu-latest\n");
    expect(job).not.toMatch(/^ {4}if:/m);
    expect(job).toMatch(/^ {10}fetch-depth: 2$/m);
    const skills = JSON.parse(readFileSync(join(ROOT, "node_modules/@softure-ai/skills/package.json"), "utf8")) as { version: string };
    expect(job).toContain(`npx --yes --ignore-scripts --package @softure-ai/skills@${skills.version} softure-skills doctor`);
    expect(checks.match(/softure-skills doctor/g)).toHaveLength(1);
    expect(checks).not.toMatch(/^ {2}pull_request:\n {4}paths/m);
  });

  it("skip the typecheck, lint and unit tests only on master and only for files a green run has passed", () => {
    const { jobs } = parse(readWorkflow("checks.yml")) as { jobs: { static: { if?: string; permissions: Record<string, string>; steps: { id?: string; name?: string; if?: string; run?: string; uses?: string; env?: Record<string, string>; "continue-on-error"?: boolean }[] } } };
    const { steps, permissions } = jobs.static;
    expect(jobs.static.if).toBeUndefined();
    expect(permissions).toEqual({ contents: "read", actions: "read" });
    const lookUp = steps.findIndex((step) => step.id === "files");
    // The scan comes before the look-up and has no condition.
    expect(steps.slice(0, lookUp).some((step) => step.run?.includes("gitleaks"))).toBe(true);
    for (const step of steps.slice(0, lookUp + 1)) expect(step.if).toBeUndefined();
    expect(steps[lookUp]?.env?.LOOK_UP).toBe("${{ github.ref == 'refs/heads/master' && '--look-up' || '' }}");
    const after = steps.slice(lookUp + 1);
    for (const step of after) expect(step.if).toBe("steps.files.outputs.passed != 'true'");
    const runs = after.map((step) => step.run ?? step.uses);
    expect(runs).toEqual(["npm ci --no-audit --no-fund", "npm run typecheck", "npm run lint", "npm test", 'git rev-parse HEAD > "$RUNNER_TEMP/checked-commit.txt"', "actions/upload-artifact@v4"]);
    // A failed check must stop the record: only the upload itself may fail.
    expect(after.map((step) => step["continue-on-error"] ?? false)).toEqual([false, false, false, false, false, true]);
  });

  it("write the roadmap state on master after every merge, one run at a time, then start the doctor", () => {
    const workflow = JSON.parse(readFileSync(join(ROOT, "context/workflow.json"), "utf8")) as { worktree: { cloudState: string } };
    expect(workflow.worktree.cloudState).toBe("action");
    const sync = readWorkflow("roadmap-sync.yml");
    expect(sync).toMatch(/push:\n {4}branches: \[master\]/);
    expect(sync).not.toContain("pull_request");
    expect(sync).toContain("concurrency:\n  group: roadmap-sync\n  cancel-in-progress: false\n");
    expect(sync).toContain("  contents: write");
    expect(sync).toContain("  actions: write");
    expect(sync).toContain("runs-on: ubuntu-latest");
    const skills = JSON.parse(readFileSync(join(ROOT, "node_modules/@softure-ai/skills/package.json"), "utf8")) as { version: string };
    expect(sync).toContain(`npx --yes --ignore-scripts --package @softure-ai/skills@${skills.version} softure-skills roadmap-sync --push`);
    expect(sync).toContain("actions/workflows/checks.yml/dispatches");
    expect(readWorkflow("checks.yml")).toContain("  workflow_dispatch:\n");
  });

  it("skip the e2e workflows on documentation only, never on the app's own content", () => {
    for (const name of ["e2e.yml", "self-host.yml"]) {
      const text = readWorkflow(name);
      expect(text, name).toContain('paths-ignore:\n      - "context/**"\n      - "docs/**"\n      - "*.md"\n');
      expect(text, name).not.toContain("content/**");
      expect(text, name).not.toContain('"**/*.md"');
    }
  });

  it("skip the e2e suites only when the base branch's rule says the pull request cannot affect the app", () => {
    for (const name of ["e2e.yml", "self-host.yml"]) {
      const { scope, ...suites } = (parse(readWorkflow(name)) as { jobs: Record<string, Record<string, unknown>> }).jobs;
      // The deciding job itself is never skipped: a skipped job would skip what needs it, the release's deploy included.
      expect(scope, name).not.toHaveProperty("if");
      expect(scope?.outputs, name).toEqual({ needed: "${{ steps.scope.outputs.needed }}" });
      const steps = scope?.steps as Record<string, unknown>[];
      expect(steps, name).toHaveLength(2);
      for (const step of steps) expect(step.if, name).toBe("github.event_name == 'pull_request'");
      expect(steps[1], name).toMatchObject({ id: "scope", uses: "./.github/actions/e2e-scope" });
      expect(Object.keys(suites).length, name).toBeGreaterThan(0);
      for (const suite of Object.values(suites)) expect(suite, name).toMatchObject({ needs: "scope", if: "${{ !cancelled() && needs.scope.outputs.needed != 'false' }}" });
    }
    const action = readFileSync(join(ROOT, ".github/actions/e2e-scope/action.yml"), "utf8");
    expect(action).toContain('git show "HEAD^1:scripts/e2e-scope.ts"');
  });

  it("install Chromium for the e2e suites through the cached action only", () => {
    for (const name of workflowNames) expect(readWorkflow(name), name).not.toContain("npx playwright install --with-deps");
    expect(readFileSync(join(ROOT, ".github/actions/playwright/action.yml"), "utf8")).toContain("path: ~/.cache/ms-playwright");
  });

  it("report the CI minutes every Monday and on demand, with read access and the issue only, kept closed", () => {
    const ciUsage = readWorkflow("ci-usage.yml");
    expect(ciUsage).toContain('cron: "30 6 * * 1"');
    expect(ciUsage).toContain("workflow_dispatch:");
    expect(ciUsage).toContain(`uses: ${CI_USAGE_WORKFLOW}@${CI_USAGE_PIN}`);
    expect(ciUsage).toMatch(/permissions:\n\s+contents: read\n\s+actions: read\n\s+issues: write\n/);
    expect(ciUsage).not.toMatch(/\$\{\{\s*secrets\./);
    expect(ciUsage).toMatch(/\n\s+close-issue: true\n/);
  });

  it("turn a week of CI minutes over the limit into an issue, on GitHub's runner, without installing packages", () => {
    const limit = readWorkflow("ci-usage.yml").split("\n  limit:\n")[1] ?? "";
    expect(limit).toContain("    needs: ci-usage\n    runs-on: ubuntu-latest\n");
    expect(limit).toContain("    permissions:\n      contents: read\n      issues: write\n");
    expect(limit).toMatch(/WEEKLY_LIMIT_MINUTES: "[1-9]\d*"/);
    expect(limit).toContain("node scripts/ci-usage-limit.ts ci-usage-report/ci-usage.json");
    expect(limit).not.toContain("npm ci");
  });

  it("verify with the same @softure-ai/deploy version as the pin", () => {
    for (const name of ["release.yml", "e2e.yml"]) {
      expect(readWorkflow(name)).toContain(`deploy-cli-version: ${DEPLOY_CLI_VERSION}`);
    }
  });

  it("run every job that holds production secrets on GitHub's runner", () => {
    for (const name of PRODUCTION_WORKFLOWS) {
      const runners = [...readWorkflow(name).matchAll(/runs-on: (.+)/g)].map((match) => match[1]);
      for (const runner of runners) expect(`${name}: ${runner ?? ""}`).toBe(`${name}: ubuntu-latest`);
    }
  });

  it("never hand the whole secrets context over or run a fork's code with secrets", () => {
    for (const name of workflowNames) {
      const text = readWorkflow(name);
      expect(text, name).not.toContain("secrets: inherit");
      expect(text, name).not.toContain("toJSON(secrets)");
      expect(text, name).not.toContain("pull_request_target");
    }
  });

  it("keep the dry run free of secrets and in dry-run mode", () => {
    const dryRun = readWorkflow("e2e.yml");
    expect(dryRun).not.toMatch(/\$\{\{\s*secrets\./);
    expect(dryRun).not.toContain("environment: production");
    expect(dryRun).toContain('WRANGLER_DRY_RUN: "1"');
    expect(dryRun).toContain("wrangler: node scripts/deploy/wrangler.ts");
  });

  it("deploy the production configuration of wrangler.jsonc through the wrapper, in the production environment", () => {
    const release = readWorkflow("release.yml");
    expect(release).toContain("environment: production");
    expect(release).toContain("wrangler: node scripts/deploy/wrangler.ts");
    expect(release).toContain("wrangler-env: production");
    expect(release).toContain("build-command: npm run build:cloudflare");
    expect(release).toContain("APP_DOMAIN: ${{ vars.APP_DOMAIN }}");
    expect(release).toContain("HYPERDRIVE_ID: ${{ vars.HYPERDRIVE_ID }}");
  });

  it("pass every secret the Worker requires by name, in env and in secret-names, and no other", () => {
    const required = readRequiredSecrets(parseJsonc(readFileSync(join(ROOT, "wrangler.jsonc"), "utf8")), "production");
    const release = readWorkflow("release.yml");
    const listed = (/secret-names: "?([^"\n]*)"?/.exec(release)?.[1] ?? "").split(/\s+/).filter((name) => name !== "");
    expect([...listed].sort()).toEqual([...required].sort());
    for (const name of required) expect(release).toContain(`${name}: \${{ secrets.${name} }}`);
  });

  it("hand the hosted Worker no list of admin addresses: whoever registered a listed address first would be the admin", () => {
    expect(readRequiredSecrets(parseJsonc(readFileSync(join(ROOT, "wrangler.jsonc"), "utf8")), "production")).not.toContain("ADMIN_EMAILS");
    for (const name of workflowNames) expect(readWorkflow(name), name).not.toContain("ADMIN_EMAILS");
    const { scripts } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> };
    expect(scripts["grant-role"]).toBe("node scripts/grant-role.ts");
  });

  it("open an issue for a failed backup check and close it on the next green run", () => {
    const verify = readWorkflow("backup-verify.yml");
    expect(verify).toContain("  issues: write");
    expect(verify).toContain("- name: Report the failed check\n        if: failure()");
    expect(verify).toContain("- name: Close the reports of earlier failures\n        if: success()");
  });

  it("run other people's actions in a job with secrets only at a pinned commit", () => {
    for (const name of [...PRODUCTION_WORKFLOWS, "roadmap-sync.yml"]) {
      for (const match of readWorkflow(name).matchAll(/uses: ((?!\.\/)\S+)/g)) expect(`${name}: ${match[1] ?? ""}`).toMatch(/@[0-9a-f]{40}$/);
    }
  });

  it("back up and verify with the backup package of the lockfile", () => {
    const { version } = JSON.parse(readFileSync(join(ROOT, "node_modules/@softure-ai/backup/package.json"), "utf8")) as { version: string };
    expect(readWorkflow("backup.yml")).toContain(`backup-cli-version: ${version}\n`);
    // The step holds the private key: the binary `npm ci` installed, never a fresh download.
    expect(readWorkflow("backup-verify.yml")).toContain("| npx --no-install softure-backup verify");
  });

  it("tell the operator every Stripe event that grants or gives back access", () => {
    for (const file of ["docs/deployment.md", ".env.example"]) {
      const text = readFileSync(join(ROOT, file), "utf8");
      for (const event of ["checkout.session.completed", "checkout.session.async_payment_succeeded", "charge.refunded", "refund.failed"]) expect(text, file).toContain(event);
    }
  });

  it("name the package of every command npx may download, since anyone can register a free name", () => {
    const guides = ["README.md", "CONTRIBUTING.md", ".env.example", "docker-compose.yml", "docs/deployment.md", "docs/self-hosting.md", ...workflowNames.map((name) => `.github/workflows/${name}`)];
    const known = /^(?:--yes )?(?:--ignore-scripts )?(?:(?:--package[= ])?@softure-ai\/|--no-install |wrangler\b|playwright\b|softure migrate\b)/;
    for (const guide of guides) {
      for (const match of readFileSync(join(ROOT, guide), "utf8").matchAll(/\bnpx\s+([^\n`]+)/g)) expect(match[1], guide).toMatch(known);
    }
  });

  it("skip the scheduled backups until the owner marks production live", () => {
    for (const name of ["backup.yml", "backup-verify.yml"]) {
      expect(readWorkflow(name)).toContain("if: ${{ github.event_name == 'workflow_dispatch' || vars.PRODUCTION_LIVE == 'true' }}");
    }
  });
});

describe("wrangler.jsonc", () => {
  const text = readFileSync(join(ROOT, "wrangler.jsonc"), "utf8");

  it("names no domain and no Hyperdrive id of the hosted instance, only placeholders", () => {
    const production = (parseJsonc(text) as { env: { production: Record<string, unknown> } }).env.production;
    expect(production.routes).toEqual([{ pattern: "__APP_DOMAIN__", custom_domain: true }]);
    expect(production.hyperdrive).toEqual([{ binding: "HYPERDRIVE", id: "__HYPERDRIVE_ID__" }]);
    expect(production.workers_dev).toBe(false);
    expect(production.name).toBe("vaultconnector");
  });
});
