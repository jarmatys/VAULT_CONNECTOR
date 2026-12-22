// Whether the person who connected a repository may still read it. The App's installation belongs to the repository's
// owner and outlives that person's access (they left the organization, or were removed as a collaborator), so a token of
// the installation alone would keep handing them the notes. The person is stored by their account id, which a renamed
// login does not change; both calls need no more than the metadata permission every App has.
import { ok, requestJson, type FetchFunction } from "@softure-ai/core";
import { z } from "zod";
import { toSourceFailure, type SourceResult } from "../source.ts";
import type { StoredGithubSource } from "../store.ts";
import { API_VERSION, MOVED_STATUSES, toFailure } from "./github-source.ts";
import { watchRefusals } from "./rate-limit.ts";

const GITHUB_API_URL = "https://api.github.com";

const userSchema = z.object({ id: z.number().int().positive(), login: z.string().min(1) });
const permissionSchema = z.object({ permission: z.string() });

/** The account id behind a person's own token. */
export function readGithubUserId(userToken: string, fetch: FetchFunction): Promise<SourceResult<number>> {
  return getJson("/user", { token: userToken, fetch, schema: userSchema }).then((user) => (user.ok ? ok(user.value.id) : user));
}

/**
 * Asks GitHub whether the person who connected `source` may read its repository, with a token of the installation.
 * `source.disconnected` when they may not, when their account is gone, or when the source names no person (connected
 * before this check existed). A refusal to answer is never read as either: the source keeps its status and reads nothing.
 */
export async function checkReaderAccess(source: StoredGithubSource, call: { readonly token: string; readonly fetch: FetchFunction }): Promise<SourceResult<null>> {
  if (source.githubUserId === null) return toSourceFailure("source.disconnected");
  const user = await getJson(`/user/${String(source.githubUserId)}`, { ...call, schema: userSchema });
  if (!user.ok) return toAccessFailure(user);
  const path = `/collaborators/${encodeURIComponent(user.value.login)}/permission`;
  const repository = `/repos/${source.repositoryFullName.split("/").map(encodeURIComponent).join("/")}`;
  const access = await getJson(`${repository}${path}`, { ...call, schema: permissionSchema, movedPath: `/repositories/${String(source.repositoryId)}${path}` });
  if (!access.ok) return toAccessFailure(access);
  return access.value.permission === "none" ? toSourceFailure("source.disconnected") : ok(null);
}

function toAccessFailure(failure: Extract<SourceResult<never>, { ok: false }>): SourceResult<never> {
  if (failure.error === "source.not_found") return toSourceFailure("source.disconnected");
  return failure.error === "source.disconnected" ? toSourceFailure("source.unexpected") : failure;
}

async function getJson<S extends z.ZodType>(
  path: string,
  call: { readonly token: string; readonly fetch: FetchFunction; readonly schema: S; /** Asked instead when a renamed repository answers a redirect. */ readonly movedPath?: string },
): Promise<SourceResult<z.output<S>>> {
  const watched = watchRefusals(call.fetch);
  const headers = { accept: "application/vnd.github+json", authorization: `Bearer ${call.token}`, "x-github-api-version": API_VERSION };
  const send = (target: string) => requestJson({ url: `${GITHUB_API_URL}${target}`, headers, schema: call.schema, fetch: watched.fetch });
  let answer = await send(path);
  if (!answer.ok && answer.status !== null && MOVED_STATUSES.has(answer.status) && call.movedPath !== undefined) answer = await send(call.movedPath);
  return answer.ok ? ok(answer.value) : toFailure(answer, watched);
}
