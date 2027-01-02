// Decides whether a pull request needs the e2e suites (.github/actions/e2e-scope): `node scripts/e2e-scope.ts <base> <head>`
// reads the files that differ between two commits and, in a workflow, sets the step output `needed`. Only what is listed
// here may skip them: documentation, agent tooling (`.claude/`, the version of `@softure-ai/skills` and its pins in the
// workflows) and unit tests. Every other file, an empty diff and anything that cannot be read need the suites. It imports
// nothing from this repository and no package, since the workflow runs the base branch's copy on its own, without `npm ci`.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

const TOOLING_PACKAGE = "@softure-ai/skills";
const LOCK_ENTRY = `node_modules/${TOOLING_PACKAGE}`;
/** The fields of the lockfile entry that a version bump changes; a change of any other field needs the suites. */
const BUMPED_LOCK_FIELDS = ["version", "resolved", "integrity"];

const DOCUMENTATION = [/^context\//, /^docs\//, /^[^/]+\.md$/];
const AGENT_TOOLING = [/^\.claude\//];
/** The same files as `include` in vitest.config.mts. */
const UNIT_TESTS = [/^src\/.+\.test\.tsx?$/, /^scripts\/.+\.test\.ts$/, /^[^/]+\.test\.ts$/];
const IRRELEVANT = [...DOCUMENTATION, ...AGENT_TOOLING, ...UNIT_TESTS];
const WORKFLOW = /^\.github\/workflows\/[^/]+\.yml$/;

export interface ChangedFile {
  path: string;
  /** The file's text on each side; null when it does not exist there. */
  readBefore: () => string | null;
  readAfter: () => string | null;
}

type Fields = Record<string, unknown>;

function readFields(value: unknown, name: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`e2e scope: ${name} is not an object`);
  return value as Fields;
}

/** The manifest without the version of the tooling package; throws when that version is not a plain one from the registry. */
function dropToolingVersion(manifest: Fields, name: string): Fields {
  const { [TOOLING_PACKAGE]: version, ...others } = readFields(manifest.devDependencies, `devDependencies of ${name}`);
  if (typeof version !== "string" || !/^\^?\d+\.\d+\.\d+$/.test(version)) throw new Error(`e2e scope: ${name} has no plain version of ${TOOLING_PACKAGE}`);
  return { ...manifest, devDependencies: others };
}

function dropToolingFromPackage(text: string): unknown {
  return dropToolingVersion(readFields(JSON.parse(text), "package.json"), "package.json");
}

function dropToolingFromLock(text: string): unknown {
  const lock = readFields(JSON.parse(text), "package-lock.json");
  const packages = readFields(lock.packages, "packages of package-lock.json");
  const entry = readFields(packages[LOCK_ENTRY], LOCK_ENTRY);
  if (typeof entry.resolved !== "string" || !entry.resolved.startsWith(`https://registry.npmjs.org/${TOOLING_PACKAGE}/-/`)) {
    throw new Error(`e2e scope: ${LOCK_ENTRY} does not come from the npm registry`);
  }
  const rest = Object.fromEntries(Object.entries(entry).filter(([field]) => !BUMPED_LOCK_FIELDS.includes(field)));
  const root = dropToolingVersion(readFields(packages[""], "the root of package-lock.json"), "package-lock.json");
  return { ...lock, packages: { ...packages, "": root, [LOCK_ENTRY]: rest } };
}

function dropToolingPins(text: string): string {
  return text.replaceAll(/@softure-ai\/skills@\d+\.\d+\.\d+(?![\w.+-])/g, `${TOOLING_PACKAGE}@<version>`);
}

function isSameWithout(file: ChangedFile, drop: (text: string) => unknown): boolean {
  const before = file.readBefore();
  const after = file.readAfter();
  return before !== null && after !== null && isDeepStrictEqual(drop(before), drop(after));
}

/** Whether a changed file can affect the app, its build or the e2e suites. */
export function canAffectApp(file: ChangedFile): boolean {
  if (IRRELEVANT.some((pattern) => pattern.test(file.path))) return false;
  if (file.path === "package.json") return !isSameWithout(file, dropToolingFromPackage);
  if (file.path === "package-lock.json") return !isSameWithout(file, dropToolingFromLock);
  if (WORKFLOW.test(file.path)) return !isSameWithout(file, dropToolingPins);
  return true;
}

function runGit(...args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
}

/** The files that differ between two commits; a rename counts as the old path and the new one. */
export function listChangedFiles(base: string, head: string): ChangedFile[] {
  const paths = runGit("diff", "--name-only", "--no-renames", "-z", base, head).split("\0").filter((path) => path !== "");
  const read = (commit: string, path: string): string | null => (runGit("ls-tree", commit, "--", path) === "" ? null : runGit("show", `${commit}:${path}`));
  return paths.map((path) => ({ path, readBefore: () => read(base, path), readAfter: () => read(head, path) }));
}

/** The verdict and its reason in one line. */
export function decideE2e(readFiles: () => ChangedFile[]): { needed: boolean; reason: string } {
  try {
    const files = readFiles();
    if (files.length === 0) return { needed: true, reason: "no changed file was found" };
    const deciding = files.find(canAffectApp);
    if (deciding !== undefined) return { needed: true, reason: `${deciding.path} can affect the app` };
    return { needed: false, reason: `none of the ${String(files.length)} changed files can affect the app` };
  } catch (error) {
    return { needed: true, reason: `the change could not be read (${error instanceof Error ? error.message : String(error)})` };
  }
}

function main(argv: readonly string[]): number {
  const [base, head] = argv;
  if (base === undefined || head === undefined) {
    console.error("usage: node scripts/e2e-scope.ts <base commit> <head commit>");
    return 1;
  }
  const { needed, reason } = decideE2e(() => listChangedFiles(base, head));
  console.log(`e2e suites ${needed ? "needed" : "skipped"}: ${reason}`);
  const output = process.env.GITHUB_OUTPUT;
  if (output) appendFileSync(output, `needed=${String(needed)}\n`);
  return 0;
}

if (import.meta.main) process.exitCode = main(process.argv.slice(2));
