// The git adapter of the vault source interface, over GitHub's git data API with an installation token of the
// account's own installation: the head commit of the branch (`commits/{branch}`), the whole tree in one listing
// (`git/trees/{tree}?recursive=1`), one blob at a time (`git/blobs/{sha}`, raw) and the difference between two
// commits (`compare/{base}...{head}`). Every call is bounded, so a sync can stop between two of them and resume, and a
// file is read on its own, never a whole archive (the 128 MB isolate on Workers; research of account-connects-git-source).
import { ok, requestBytes, requestJson, type FetchFunction, type HttpBytesFailure, type HttpJsonFailure, type Ok } from "@softure-ai/core";
import { z } from "zod";
import { keepFirstSuccess } from "../listing.ts";
import { toSourceFailure, type SourceChange, type SourceErrorCode, type SourceFile, type SourceResult, type VaultSource } from "../source.ts";

const GITHUB_API_URL = "https://api.github.com";
const API_VERSION = "2022-11-28";

/** GitHub lists at most 300 files of a comparison; at the cap the list may be cut, so the caller resyncs. */
export const COMPARE_FILE_CAP = 300;

/** The largest note or attachment one call reads (GitHub's blob API serves up to 100 MB). */
const DEFAULT_MAX_FILE_BYTES = 25 * 1024 * 1024;

export interface GithubRepositoryRef {
  /** `owner/name`. */
  readonly fullName: string;
  /** GitHub's id, which survives a rename: used once the name answers with a redirect. */
  readonly id?: number;
  readonly branch: string;
}

export interface GithubSourceOptions {
  readonly repository: GithubRepositoryRef;
  /**
   * An installation token that reaches the repository with contents read. Asked for once per adapter (one sync step,
   * well inside the token's hour), on its first API call; a failure is not kept, so the next call asks again.
   */
  readonly getToken: () => Promise<SourceResult<string>>;
  readonly fetch?: FetchFunction;
  readonly apiUrl?: string;
  readonly maxFileBytes?: number;
}

const commitSchema = z.object({ sha: z.string().regex(/^[0-9a-f]{40}$/), commit: z.object({ tree: z.object({ sha: z.string().min(1) }) }) });

const treeSchema = z.object({
  truncated: z.boolean(),
  tree: z.array(z.object({ path: z.string().min(1), mode: z.string(), type: z.string(), sha: z.string().min(1), size: z.number().int().nonnegative().optional() })),
});

const compareSchema = z.object({
  status: z.enum(["ahead", "behind", "diverged", "identical"]),
  files: z
    .array(
      z.object({
        filename: z.string().min(1),
        status: z.enum(["added", "removed", "modified", "renamed", "copied", "changed", "unchanged"]),
        sha: z.string().nullish(),
        previous_filename: z.string().nullish(),
      }),
    )
    .default([]),
});

/** What GitHub answers for a repository that was renamed or moved. */
const MOVED_STATUSES: ReadonlySet<number> = new Set([301, 302, 307, 308]);
/** GitHub's limit starts again every hour; a longer wait is a wrong clock. */
const MAX_RESET_WAIT_SECONDS = 3_600;

/** Git modes of entries that are not plain files: symlinks (120000) and submodules (160000). */
const NON_FILE_MODES: ReadonlySet<string> = new Set(["120000", "160000"]);

export function createGithubSource(options: GithubSourceOptions): VaultSource {
  const apiUrl = (options.apiUrl ?? GITHUB_API_URL).replace(/\/+$/, "");
  let repositoryPath = `${apiUrl}/repos/${options.repository.fullName.split("/").map(encodeURIComponent).join("/")}`;
  const readToken = keepFirstSuccess(options.getToken);
  const { fetch: baseFetch = globalThis.fetch } = options;

  /**
   * One call to the repository with the answer's headers beside it, which tell a rate limit from a refusal. A renamed or
   * moved repository answers a redirect, which core never follows: the call is made again by the repository's id.
   */
  async function call<T>(
    path: string,
    send: (url: string, fetch: FetchFunction) => Promise<Ok<T> | HttpJsonFailure | HttpBytesFailure>,
  ): Promise<SourceResult<T>> {
    let headers: Headers | null = null;
    let refusal = "";
    const fetch: FetchFunction = async (input, init) => {
      const response = await baseFetch(input, init);
      headers = response.headers;
      refusal = response.status === 403 ? await response.clone().text() : "";
      return response;
    };
    let answer = await send(`${repositoryPath}${path}`, fetch);
    if (!answer.ok && answer.status !== null && MOVED_STATUSES.has(answer.status) && options.repository.id !== undefined) {
      repositoryPath = `${apiUrl}/repositories/${String(options.repository.id)}`;
      answer = await send(`${repositoryPath}${path}`, fetch);
    }
    return answer.ok ? answer : toFailure(answer, headers, refusal);
  }

  async function getJson<S extends z.ZodType>(path: string, schema: S): Promise<SourceResult<z.output<S>>> {
    const accessToken = await readToken();
    if (!accessToken.ok) return accessToken;
    const headers = { accept: "application/vnd.github+json", authorization: `Bearer ${accessToken.value}`, "x-github-api-version": API_VERSION };
    return call(path, (url, fetch) => requestJson({ url, headers, schema, fetch }));
  }

  async function readHead(): Promise<SourceResult<{ readonly sha: string; readonly treeSha: string }>> {
    const commit = await getJson(`/commits/${encodeURIComponent(options.repository.branch)}`, commitSchema);
    if (!commit.ok) return commit;
    return ok({ sha: commit.value.sha, treeSha: commit.value.commit.tree.sha });
  }

  return {
    kind: "github",

    async getCursor() {
      const head = await readHead();
      return head.ok ? ok(head.value.sha) : head;
    },

    async listTree() {
      const head = await readHead();
      if (!head.ok) return head;
      const tree = await getJson(`/git/trees/${encodeURIComponent(head.value.treeSha)}?recursive=1`, treeSchema);
      if (!tree.ok) return tree;
      // A cut listing would look like deleted files to the sync; refuse it rather than work from part of the vault.
      if (tree.value.truncated) return toSourceFailure("source.too_large");
      const files: SourceFile[] = tree.value.tree
        .filter((entry) => entry.type === "blob" && !NON_FILE_MODES.has(entry.mode))
        .map((entry) => ({ path: entry.path, version: entry.sha, size: entry.size ?? 0 }));
      return ok({ cursor: head.value.sha, files });
    },

    async readFile(file) {
      const accessToken = await readToken();
      if (!accessToken.ok) return accessToken;
      const headers = { authorization: `Bearer ${accessToken.value}`, "x-github-api-version": API_VERSION };
      const maxBytes = options.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES;
      const answer = await call(`/git/blobs/${encodeURIComponent(file.version)}`, (url, fetch) =>
        requestBytes({ url, headers, accept: "application/vnd.github.raw", maxBytes, fetch }),
      );
      return answer.ok ? ok(answer.value.bytes) : answer;
    },

    async listChangesSince(cursor) {
      const head = await readHead();
      if (!head.ok) return head;
      if (head.value.sha === cursor) return ok({ kind: "changes", cursor, changes: [] });
      const comparison = await getJson(`/compare/${encodeURIComponent(cursor)}...${head.value.sha}`, compareSchema);
      // A cursor GitHub no longer knows (history rewritten and collected) cannot be compared: list the tree again.
      if (!comparison.ok) return comparison.error === "source.not_found" ? ok({ kind: "full_resync", cursor: head.value.sha }) : comparison;
      const isLinear = comparison.value.status === "ahead" || comparison.value.status === "identical";
      if (!isLinear || comparison.value.files.length >= COMPARE_FILE_CAP) return ok({ kind: "full_resync", cursor: head.value.sha });
      const changes = comparison.value.files.flatMap((entry): SourceChange[] => toChange(entry));
      return ok({ kind: "changes", cursor: head.value.sha, changes });
    },
  };
}

function toChange(entry: z.output<typeof compareSchema>["files"][number]): SourceChange[] {
  const version = entry.sha ?? "";
  switch (entry.status) {
    case "removed":
      return [{ kind: "removed", path: entry.filename }];
    case "renamed":
      return entry.previous_filename === null || entry.previous_filename === undefined
        ? [{ kind: "added", path: entry.filename, version }]
        : [{ kind: "renamed", path: entry.filename, previousPath: entry.previous_filename, version }];
    case "added":
    case "copied":
      return [{ kind: "added", path: entry.filename, version }];
    case "modified":
    case "changed":
      return [{ kind: "modified", path: entry.filename, version }];
    case "unchanged":
      return [];
  }
}

/**
 * core's HTTP failure as a source code: 404 not found, 401/403 disconnected. GitHub also answers 403 to a rate limit: the
 * hourly one with no requests left and the time it starts again, the short-term one with `retry-after`.
 */
function toFailure(answer: HttpJsonFailure | HttpBytesFailure, headers: Headers | null, refusal: string): SourceResult<never> {
  if (answer.status === 404 || answer.status === 409) return toSourceFailure("source.not_found");
  if (answer.status === 403) {
    const retryAfter = readSeconds(headers?.get("retry-after"));
    if (retryAfter !== null) return toSourceFailure("source.rate_limited", retryAfter);
    if (headers?.get("x-ratelimit-remaining") === "0") return toSourceFailure("source.rate_limited", readResetWait(headers));
    // The short-term limit may come without either header; its message names it.
    if (/rate limit/i.test(refusal)) return toSourceFailure("source.rate_limited", null);
  }
  if (answer.error === "core.http_rate_limited") {
    return toSourceFailure("source.rate_limited", "retryAfterSeconds" in answer ? answer.retryAfterSeconds : null);
  }
  const code: SourceErrorCode = toCode(answer.error);
  return toSourceFailure(code, "retryAfterSeconds" in answer ? answer.retryAfterSeconds : null);
}

function readSeconds(value: string | null | undefined): number | null {
  return value !== null && value !== undefined && /^\d{1,9}$/.test(value) ? Number(value) : null;
}

/** The wait until the hourly limit starts again (`x-ratelimit-reset`, a time in seconds), at least one second. */
function readResetWait(headers: Headers): number | null {
  const reset = headers.get("x-ratelimit-reset");
  if (reset === null || !/^\d{1,12}$/.test(reset)) return null;
  return Math.min(MAX_RESET_WAIT_SECONDS, Math.max(1, Number(reset) - Math.floor(Date.now() / 1000)));
}

function toCode(error: (HttpJsonFailure | HttpBytesFailure)["error"]): SourceErrorCode {
  switch (error) {
    case "core.http_refused":
      return "source.disconnected";
    case "core.http_too_large":
      return "source.too_large";
    case "core.http_unreachable":
    case "core.http_unavailable":
      return "source.unavailable";
    default:
      return "source.unexpected";
  }
}
