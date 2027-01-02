// Tells whether the files of the checked-out commit already passed the typecheck, the linter and the unit tests
// (checks.yml): `node scripts/checked-files.ts [--look-up]`. A run that passed them keeps an artifact named after its files
// (every path, mode and content hash of the git tree). With `--look-up` the script asks GitHub for that artifact. In a
// workflow it sets the step outputs `artifact` (the name) and `passed`. Only a clear answer counts: an error, an expired
// artifact, a run of a fork or one that is not a green run of checks.yml all mean "not passed". No dependency, so the step
// runs before `npm ci`.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const CHECKS_WORKFLOW = ".github/workflows/checks.yml";
/** Written on master by roadmap-sync.yml after a merge, from text the pull request's own run has checked. */
const SYNCED_FILES = ["context/state.json", "context/foundation/roadmap.md"];
const REQUEST_TIMEOUT_MS = 20_000;

type Fields = Record<string, unknown>;
/** Reads a path of this repository's REST API, e.g. `/actions/runs/1`. */
export type ReadApi = (path: string) => Promise<unknown>;

function readFields(value: unknown, name: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`checked files: ${name} is not an object`);
  return value as Fields;
}

/** The artifact name for a tree, from the output of `git ls-tree -r -z --full-tree <commit>`. */
export function nameArtifact(tree: string): string {
  const entries = tree.split("\0").filter((entry) => entry !== "" && !SYNCED_FILES.includes(entry.slice(entry.indexOf("\t") + 1)));
  if (entries.length === 0) throw new Error("checked files: the tree is empty");
  return `checks-passed-${createHash("sha256").update(entries.join("\0")).digest("hex")}`;
}

/** The address of a green run of checks.yml in this repository that kept the artifact, or null. */
export async function findPassedRun(artifact: string, readApi: ReadApi): Promise<string | null> {
  const list = readFields(await readApi(`/actions/artifacts?name=${artifact}&per_page=20`), "the artifact list").artifacts;
  if (!Array.isArray(list)) throw new Error("checked files: the artifact list has no artifacts");
  for (const item of list) {
    const found = readFields(item, "an artifact");
    if (found.name !== artifact || found.expired !== false) continue;
    const source = readFields(found.workflow_run, "the artifact's run");
    // A fork's pull request runs its own copy of the workflow, so its artifact proves nothing.
    if (typeof source.id !== "number" || typeof source.repository_id !== "number" || source.head_repository_id !== source.repository_id) continue;
    const run = readFields(await readApi(`/actions/runs/${String(source.id)}`), "the run");
    if (run.path === CHECKS_WORKFLOW && run.status === "completed" && run.conclusion === "success") return String(run.html_url);
  }
  return null;
}

function createApiReader(env: NodeJS.ProcessEnv): ReadApi {
  const { GITHUB_API_URL: api, GITHUB_REPOSITORY: repository, GH_TOKEN: token } = env;
  if (!api || !repository || !token) throw new Error("checked files: GITHUB_API_URL, GITHUB_REPOSITORY and GH_TOKEN are needed to look up a run");
  return async (path) => {
    const response = await fetch(`${api}/repos/${repository}${path}`, {
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`checked files: GitHub answered ${String(response.status)} for ${path}`);
    return (await response.json()) as unknown;
  };
}

async function lookUp(artifact: string): Promise<string | null> {
  try {
    return await findPassedRun(artifact, createApiReader(process.env));
  } catch (error) {
    console.log(`The look-up failed, so every check runs: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

async function main(argv: readonly string[]): Promise<void> {
  const artifact = nameArtifact(execFileSync("git", ["ls-tree", "-r", "-z", "--full-tree", "HEAD"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
  const run = argv.includes("--look-up") ? await lookUp(artifact) : null;
  console.log(run === null ? "These files have no earlier green run to rely on: every check runs." : `The same files passed the typecheck, the linter and the unit tests in ${run}`);
  const output = process.env.GITHUB_OUTPUT;
  if (output) appendFileSync(output, `artifact=${artifact}\npassed=${String(run !== null)}\n`);
}

if (import.meta.main) await main(process.argv.slice(2));
