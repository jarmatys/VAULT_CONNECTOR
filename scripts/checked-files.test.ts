import { describe, expect, it } from "vitest";
import { findPassedRun, nameArtifact, type ReadApi } from "./checked-files.ts";

const entry = (path: string, hash = "1111", mode = "100644") => `${mode} blob ${hash}\t${path}`;
const buildTree = (...entries: string[]) => `${entries.join("\0")}\0`;

describe("nameArtifact", () => {
  const tree = buildTree(entry("package.json"), entry("src/app.ts"));

  it("is the same for the same files and differs for another content, path or mode", () => {
    const name = nameArtifact(tree);
    expect(name).toMatch(/^checks-passed-[0-9a-f]{64}$/);
    expect(nameArtifact(buildTree(entry("package.json"), entry("src/app.ts")))).toBe(name);
    expect(nameArtifact(buildTree(entry("package.json"), entry("src/app.ts", "2222")))).not.toBe(name);
    expect(nameArtifact(buildTree(entry("package.json"), entry("src/main.ts")))).not.toBe(name);
    expect(nameArtifact(buildTree(entry("package.json"), entry("src/app.ts", "1111", "100755")))).not.toBe(name);
    expect(nameArtifact(buildTree(entry("package.json"), entry("src/app.ts"), entry("src/new.ts")))).not.toBe(name);
  });

  it("leaves out only the two files the roadmap sync writes on master", () => {
    expect(nameArtifact(buildTree(entry("context/foundation/roadmap.md"), entry("context/state.json"), entry("package.json"), entry("src/app.ts")))).toBe(nameArtifact(tree));
    for (const path of ["context/workflow.json", "context/foundation/prd.md", "docs/context/state.json"]) {
      expect(nameArtifact(buildTree(entry(path), entry("package.json"), entry("src/app.ts"))), path).not.toBe(nameArtifact(tree));
    }
  });

  it("refuses an empty tree", () => {
    expect(() => nameArtifact("")).toThrow("the tree is empty");
  });
});

describe("findPassedRun", () => {
  const NAME = "checks-passed-abc";
  const artifact = (changes: Record<string, unknown> = {}) => ({ name: NAME, expired: false, workflow_run: { id: 7, repository_id: 1, head_repository_id: 1 }, ...changes });
  const greenRun = { path: ".github/workflows/checks.yml", status: "completed", conclusion: "success", html_url: "https://example.com/runs/7" };
  const api = (artifacts: unknown, run: unknown = greenRun): ReadApi => (path) => Promise.resolve(path.startsWith("/actions/artifacts?") ? { artifacts } : run);

  it("names the green run that kept the artifact", async () => {
    await expect(findPassedRun(NAME, api([artifact()]))).resolves.toBe("https://example.com/runs/7");
  });

  it("finds nothing without an artifact", async () => {
    await expect(findPassedRun(NAME, api([]))).resolves.toBeNull();
  });

  it.each([
    ["has expired", { expired: true }],
    ["carries another name", { name: "checks-passed-abcd" }],
    ["comes from a fork", { workflow_run: { id: 7, repository_id: 1, head_repository_id: 2 } }],
    ["does not say which repository it comes from", { workflow_run: { id: 7 } }],
  ])("ignores an artifact that %s", async (_reason, changes) => {
    await expect(findPassedRun(NAME, api([artifact(changes)]))).resolves.toBeNull();
  });

  it.each([
    ["failed", { conclusion: "failure" }],
    ["was cancelled", { conclusion: "cancelled" }],
    ["is still running", { status: "in_progress", conclusion: null }],
    ["belongs to another workflow", { path: ".github/workflows/e2e.yml" }],
  ])("ignores a run that %s", async (_reason, changes) => {
    await expect(findPassedRun(NAME, api([artifact()], { ...greenRun, ...changes }))).resolves.toBeNull();
  });

  it("looks past an artifact that does not count to one that does", async () => {
    await expect(findPassedRun(NAME, api([artifact({ expired: true }), artifact()]))).resolves.toBe("https://example.com/runs/7");
  });

  it("fails on an answer it does not understand, which the command turns into running every check", async () => {
    await expect(findPassedRun(NAME, api(undefined))).rejects.toThrow("the artifact list has no artifacts");
  });
});
