import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { canAffectApp, decideE2e, listChangedFiles } from "./e2e-scope.ts";

const change = (path: string, before: string | null = "a", after: string | null = "b") => ({ path, readBefore: () => before, readAfter: () => after });

const SKILLS = "@softure-ai/skills";
const buildPackage = (skills: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({ name: "app", dependencies: { next: "^16.0.0" }, devDependencies: { [SKILLS]: skills, vitest: "^4.0.0" }, ...extra });

function buildLock(version: string, entry: Record<string, unknown> = {}, packages: Record<string, unknown> = {}) {
  return JSON.stringify({
    lockfileVersion: 3,
    packages: {
      "": { devDependencies: { [SKILLS]: `^${version}` } },
      [`node_modules/${SKILLS}`]: { version, resolved: `https://registry.npmjs.org/${SKILLS}/-/skills-${version}.tgz`, integrity: `sha512-${version}`, dev: true, ...entry },
      "node_modules/next": { version: "16.0.0" },
      ...packages,
    },
  });
}

describe("canAffectApp", () => {
  it.each(["context/state.json", "docs/ci-usage.md", "AGENTS.md", ".claude/skills/softure-plan/SKILL.md", "src/vault/sync/sync.test.ts", "src/components/panel/list.test.tsx", "scripts/deploy/wrangler.test.ts", "next.config.test.ts"])(
    "is false for documentation, agent tooling and unit tests: %s",
    (path) => {
      expect(canAffectApp(change(path))).toBe(false);
    },
  );

  it.each([
    "src/vault/sync/sync.ts",
    "src/test.ts",
    "content/docs/start.md",
    "src/docs/readme.md",
    "e2e/panel.spec.ts",
    "e2e/helper.test.ts",
    "scripts/e2e-scope.ts",
    "scripts/worker.ts",
    "src/vault/migrations/0001_notes.sql",
    "Dockerfile",
    "docker-compose.yml",
    "vitest.config.mts",
    ".npmrc",
    ".github/actions/e2e-scope/action.yml",
    "src/.claude/settings.json",
    "a-new-file",
  ])("is true for every other file: %s", (path) => {
    expect(canAffectApp(change(path))).toBe(true);
  });

  it("counts as unit tests exactly what vitest runs", () => {
    const config = readFileSync(join(import.meta.dirname, "../vitest.config.mts"), "utf8");
    expect(config).toContain('include: ["src/**/*.test.ts", "src/**/*.test.tsx", "scripts/**/*.test.ts", "*.test.ts"]');
  });

  it("lets a version bump of the agent tooling pass in package.json, and nothing next to it", () => {
    const before = buildPackage("^0.57.0");
    expect(canAffectApp(change("package.json", before, buildPackage("^0.58.0")))).toBe(false);
    expect(canAffectApp(change("package.json", before, buildPackage("^0.58.0", { dependencies: { next: "^16.1.0" } })))).toBe(true);
    expect(canAffectApp(change("package.json", before, buildPackage("^0.58.0", { scripts: { postinstall: "x" } })))).toBe(true);
    expect(canAffectApp(change("package.json", before, null))).toBe(true);
  });

  it("refuses a tooling version that is not a plain one", () => {
    expect(() => canAffectApp(change("package.json", buildPackage("^0.57.0"), buildPackage("github:someone/skills")))).toThrow("no plain version");
  });

  it("lets the tooling's own lockfile entry change its version, source and hash only", () => {
    const before = buildLock("0.57.0");
    expect(canAffectApp(change("package-lock.json", before, buildLock("0.58.0")))).toBe(false);
    expect(canAffectApp(change("package-lock.json", before, buildLock("0.58.0", { dependencies: { zod: "^4.0.0" } })))).toBe(true);
    expect(canAffectApp(change("package-lock.json", before, buildLock("0.58.0", {}, { "node_modules/next": { version: "16.0.1" } })))).toBe(true);
    expect(canAffectApp(change("package-lock.json", before, buildLock("0.58.0", {}, { "node_modules/zod": { version: "4.0.0" } })))).toBe(true);
    expect(() => canAffectApp(change("package-lock.json", before, buildLock("0.58.0", { resolved: "https://example.com/skills.tgz" })))).toThrow("does not come from the npm registry");
  });

  it("lets a workflow change its pin of the tooling only", () => {
    const pin = (version: string, rest = "") => `      - run: npx --package ${SKILLS}@${version} softure-skills doctor${rest}\n`;
    expect(canAffectApp(change(".github/workflows/checks.yml", pin("0.57.0"), pin("0.58.0")))).toBe(false);
    expect(canAffectApp(change(".github/workflows/checks.yml", pin("0.57.0"), pin("0.58.0", " || true")))).toBe(true);
    expect(canAffectApp(change(".github/workflows/checks.yml", pin("0.57.0"), pin("0.58.0-beta.1")))).toBe(true);
    expect(canAffectApp(change(".github/workflows/new.yml", null, pin("0.58.0")))).toBe(true);
  });
});

describe("decideE2e", () => {
  it("needs the suites as soon as one file can affect the app, and names it", () => {
    expect(decideE2e(() => [change("AGENTS.md"), change("src/worker.ts")])).toEqual({ needed: true, reason: "src/worker.ts can affect the app" });
    expect(decideE2e(() => [change("AGENTS.md"), change("src/worker.test.ts")]).needed).toBe(false);
  });

  it("needs the suites when nothing changed or the change cannot be read", () => {
    expect(decideE2e(() => []).needed).toBe(true);
    expect(decideE2e(() => [change("package.json", "{", "{")]).needed).toBe(true);
    expect(
      decideE2e(() => {
        throw new Error("bad commit");
      }),
    ).toEqual({ needed: true, reason: "the change could not be read (bad commit)" });
  });
});

describe("listChangedFiles and the command", () => {
  let repo = "";
  const startFolder = process.cwd();
  const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: repo, encoding: "utf8", env: { NODE_ENV: "test", PATH: process.env.PATH ?? "" } });
  const write = (path: string, text: string) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  };
  const commit = () => {
    git("add", "-A");
    git("commit", "-qm", "change");
  };
  const runCommand = () => {
    const output = join(repo, ".git", "step-output");
    writeFileSync(output, "");
    execFileSync(process.execPath, [join(import.meta.dirname, "e2e-scope.ts"), "HEAD^1", "HEAD"], { cwd: repo, env: { NODE_ENV: "test", PATH: process.env.PATH ?? "", GITHUB_OUTPUT: output } });
    return readFileSync(output, "utf8");
  };

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), "e2e-scope-"));
    git("init", "-q");
    write("src/app.ts", "export const a = 1;\n");
    write("src/app.test.ts", "// test\n");
    write("package.json", buildPackage("^0.57.0"));
    commit();
  });
  afterEach(() => {
    process.chdir(startFolder);
    rmSync(repo, { recursive: true, force: true });
  });

  it("skips the suites for a tooling bump with a changed unit test", () => {
    write("package.json", buildPackage("^0.58.0"));
    write("src/app.test.ts", "// another test\n");
    commit();
    expect(runCommand()).toBe("needed=false\n");
  });

  it("needs the suites for an app file renamed to a unit test", () => {
    renameSync(join(repo, "src/app.ts"), join(repo, "src/renamed.test.ts"));
    commit();
    expect(runCommand()).toBe("needed=true\n");
  });

  it("needs the suites for a deleted app file, and not for a deleted unit test", () => {
    rmSync(join(repo, "src/app.test.ts"));
    commit();
    expect(runCommand()).toBe("needed=false\n");
    rmSync(join(repo, "src/app.ts"));
    commit();
    expect(runCommand()).toBe("needed=true\n");
  });

  it("needs the suites when a commit does not exist", () => {
    expect(runCommand()).toBe("needed=true\n");
  });

  it("reads paths with spaces and quotes as they are", () => {
    write('docs/a "b" \u00fc.md', "x\n");
    commit();
    process.chdir(repo);
    const files = listChangedFiles("HEAD^1", "HEAD");
    expect(files.map((file) => [file.path, file.readBefore(), file.readAfter()])).toEqual([['docs/a "b" \u00fc.md', null, "x\n"]]);
  });
});
