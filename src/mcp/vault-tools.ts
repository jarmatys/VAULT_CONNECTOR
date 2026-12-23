// The four read-only tools an assistant gets (FR-12 to FR-16): `vault_index`, `get_note`, `search_vault`,
// `vault_status`. Each answer is built for one account from what it shares now (shared-notes.ts); every text taken from
// notes sits between the untrusted-data markers. No tool writes anything to the vault: they read the table of contents,
// the picks, the sync runs, the copies and the search index, never the source. A search counts one request against the
// account's monthly allowance (search-allowance.ts), the only row a tool call adds. Once the account's access ended,
// the three reading tools answer with the product's website instead (access.ts).
import { formatMessage, type Clock, type SoftureConfig } from "@softure-ai/core";
import type { Queryable } from "@softure-ai/db";
import type { FileStorage } from "@softure-ai/files";
import type { Embedder } from "@softure-ai/llm";
import type { McpServer } from "@modelcontextprotocol/server";
import { toolError, toolResult, withToolErrors } from "@softure-ai/mcp-access/server";
import { z } from "zod";
import { en } from "../messages/en.ts";
import { isUnderFolder } from "../vault/folders/shared-folders.ts";
import { getIndexProgress } from "../vault/index/index-store.ts";
import { KEYWORD_ONLY_MODEL } from "../vault/index/index-step.ts";
import { embedQuery, rankPassages, type PassageHit, type SearchMode } from "../vault/index/search-passages.ts";
import { findSource, getSourceLabel } from "../vault/sources/store.ts";
import { createAccountNoteStorage } from "../vault/storage/note-storage.ts";
import { forgetMissingCopies } from "../vault/sync/missing-copies.ts";
import { findLatestRun, findOpenRun } from "../vault/sync/sync-store.ts";
import { toMebibytes } from "../vault/limits/account-limits.ts";
import { getPlanUsage } from "../vault/limits/plan-usage.ts";
import { meterEmbedder } from "../vault/limits/embedding-spend.ts";
import { explainEndedAccess } from "./access.ts";
import { getSearchUsage, withSearchAllowance, type SearchUsage } from "./search-allowance.ts";
import { loadSharedNotes, matchFolder, normalizeFolder, resolveNotePath, type SharedNotes } from "./shared-notes.ts";
import { wrapUntrusted } from "./untrusted.ts";
import { formatMinute, renderVaultIndex } from "./vault-index.ts";

/**
 * What the tools read. `server.ts` resolves it once for every account server it builds, before any method runs, so a
 * `tools/list` resolves it too; the servers that only measure or describe the tool list never resolve it.
 */
export interface VaultReadContext {
  readonly db: Queryable;
  /** Null when the instance has no note store: nothing was synced and nothing can be read. */
  readonly storage: { readonly storage: FileStorage; readonly keySecret: string } | null;
  /** The panel's address, where the account connects a source and picks folders. */
  readonly panelUrl: string;
  /** The app's configuration and clock, for the search allowance (metering). */
  readonly config: SoftureConfig;
  readonly clock: Clock;
  /** The model that embeds a search query; null on a keyword-only instance. */
  readonly embedder: Embedder | null;
}

export type VaultReadContextReader = () => Promise<VaultReadContext>;

/** Notes longer than this many characters are cut, with a note saying so. */
export const MAX_NOTE_CHARACTERS = 60_000;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
/** Every tool needs the linked account's read access; ChatGPT reads this to offer its sign-in (VC-19). */
const OAUTH_READ = { securitySchemes: [{ type: "oauth2", scopes: ["mcp:read"] }] } as const;
const tools = en.mcp.tools;
const copy = en.mcp.answers;

const vaultIndexInput = z.object({
  folder: z.string().max(1024).optional().describe(tools.vaultIndex.folder),
  filter: z.string().max(200).optional().describe(tools.vaultIndex.filter),
  depth: z.number().int().min(1).max(5).optional().describe(tools.vaultIndex.depth),
  recursive: z.boolean().optional().describe(tools.vaultIndex.recursive),
  sort: z.enum(["name", "recent"]).optional().describe(tools.vaultIndex.sort),
  max_results: z.number().int().min(1).max(500).optional().describe(tools.vaultIndex.maxResults),
});

const getNoteInput = z.object({ path: z.string().max(1024).describe(tools.getNote.path) });

/** Passages returned when the assistant names no number, and the most it may ask for. */
const DEFAULT_SEARCH_RESULTS = 8;
const MAX_SEARCH_RESULTS = 20;

const searchVaultInput = z.object({
  query: z.string().max(500).describe(tools.searchVault.query),
  folder: z.string().max(1024).optional().describe(tools.searchVault.folder),
  mode: z.enum(["hybrid", "keyword", "meaning"]).optional().describe(tools.searchVault.mode),
  max_results: z.number().int().min(1).max(MAX_SEARCH_RESULTS).optional().describe(tools.searchVault.maxResults),
});

export function registerVaultTools(server: McpServer, input: { readonly userId: string; readonly getContext: VaultReadContextReader }): void {
  const { userId, getContext } = input;

  server.registerTool(
    "vault_index",
    { title: tools.vaultIndex.title, description: tools.vaultIndex.description, inputSchema: vaultIndexInput, annotations: { title: tools.vaultIndex.title, ...READ_ONLY }, _meta: OAUTH_READ },
    (args) =>
      withToolErrors(
        async () => {
          const ctx = await getContext();
          const opened = await openSharedNotes(ctx, userId);
          if (opened.kind === "blocked") return toolError(opened.reason);
          const { shared } = opened;
          const latest = await findLatestRun(ctx.db, userId);
          const answer = renderVaultIndex(
            shared.notes,
            { folder: args.folder, filter: args.filter, depth: args.depth, recursive: args.recursive, sort: args.sort, maxResults: args.max_results },
            latest?.finishedAt ?? null,
          );
          return answer.isError ? toolError(answer.text) : toolResult(answer.text);
        },
        { label: "vault_index" },
      ),
  );

  server.registerTool(
    "get_note",
    { title: tools.getNote.title, description: tools.getNote.description, inputSchema: getNoteInput, annotations: { title: tools.getNote.title, ...READ_ONLY }, _meta: OAUTH_READ },
    (args) =>
      withToolErrors(
        async () => {
          if (args.path.trim() === "") return toolError(copy.noteRequired);
          const ctx = await getContext();
          const opened = await openSharedNotes(ctx, userId);
          if (opened.kind === "blocked") return toolError(opened.reason);
          const { shared } = opened;
          const note = resolveNotePath(args.path, shared.notes);
          if (note === null || ctx.storage === null) return toolError(formatMessage(copy.noteNotFound, { path: args.path }));
          const bytes = await createAccountNoteStorage(ctx.storage.storage, ctx.storage.keySecret, userId).readNote(note.path);
          if (bytes === null) {
            await forgetMissingCopies(ctx, userId, [note]);
            return toolError(formatMessage(copy.noteMissing, { path: wrapUntrusted(note.path) }));
          }
          return toolResult(wrapUntrusted(`# ${note.path}\n\n${cutNote(new TextDecoder().decode(bytes))}`));
        },
        { label: "get_note" },
      ),
  );

  server.registerTool(
    "search_vault",
    { title: tools.searchVault.title, description: tools.searchVault.description, inputSchema: searchVaultInput, annotations: { title: tools.searchVault.title, ...READ_ONLY }, _meta: OAUTH_READ },
    (args) =>
      withToolErrors(
        async () => {
          if (args.query.trim() === "") return toolError(copy.queryRequired);
          const ctx = await getContext();
          const opened = await openSharedNotes(ctx, userId);
          if (opened.kind === "blocked") return toolError(opened.reason);
          const { shared } = opened;
          // The gate refuses an instance without a note store, so there is a key secret here.
          if (ctx.storage === null) return toolError(copy.unconfigured);
          const { keySecret } = ctx.storage;
          const requested = args.folder === undefined ? null : normalizeFolder(args.folder);
          const folder = requested === null || requested === "" ? requested : resolveSearchFolder(requested, shared);
          if (requested !== null && folder === null) {
            // The assistant's own words are echoed as they are; the shared folders' names are the vault's, so data.
            return toolError(formatMessage(copy.searchFolderUnknown, { folder: requested, folders: wrapUntrusted(shared.folders.join(", ")) }));
          }
          const mode = args.mode ?? "hybrid";
          const moduleContext = { db: ctx.db, clock: ctx.clock, config: ctx.config };
          const usage = await getSearchUsage(moduleContext, userId);
          if (usage.limit !== null && usage.used >= usage.limit) return refuseSearch(usage);
          // Before the counting transaction, which locks the account's usage row: the model may take long to answer. The
          // call records its tokens against the account (VC-14), whatever becomes of the search.
          const embedder = ctx.embedder === null ? null : meterEmbedder(ctx.embedder, moduleContext, "search");
          const queryVector = await embedQuery({ userId, query: args.query, embedder, mode });
          const outcome = await withSearchAllowance(moduleContext, userId, (db) =>
            rankPassages(db, {
              userId,
              keySecret,
              query: args.query,
              embedder,
              queryVector,
              mode,
              folders: folder === null || folder === "" ? shared.folders : [folder],
              limit: args.max_results ?? DEFAULT_SEARCH_RESULTS,
            }),
          );
          if (outcome.kind === "refused") return refuseSearch(outcome.usage);
          const progress = await getIndexProgress(ctx.db, { userId, model: ctx.embedder?.modelId ?? KEYWORD_ONLY_MODEL });
          return toolResult(
            renderSearchAnswer({
              query: args.query.trim(),
              folder: folder === null || folder === "" ? null : folder,
              mode,
              usedMeaning: outcome.value.usedMeaning,
              hasModel: ctx.embedder !== null,
              hits: outcome.value.hits,
              stillIndexing: progress.indexed < progress.notes ? { indexed: progress.indexed, notes: progress.notes } : null,
            }),
          );
        },
        { label: "search_vault" },
      ),
  );

  server.registerTool(
    "vault_status",
    { title: tools.vaultStatus.title, description: tools.vaultStatus.description, annotations: { title: tools.vaultStatus.title, ...READ_ONLY }, _meta: OAUTH_READ },
    () => withToolErrors(async () => toolResult(await describeStatus(await getContext(), userId)), { label: "vault_status" }),
  );
}

/** The answer once the month's searches are used. */
function refuseSearch(usage: SearchUsage) {
  return toolError(formatMessage(copy.searchAllowanceUsed, { limit: usage.limit ?? 0, resetsAt: formatMinute(usage.resetsAt) }));
}

/** The note's text, cut at the limit (by characters, never inside one) with a line saying so. */
export function cutNote(text: string): string {
  const characters = [...text];
  if (characters.length <= MAX_NOTE_CHARACTERS) return text;
  return `${characters.slice(0, MAX_NOTE_CHARACTERS).join("")}\n\n${formatMessage(copy.noteCut, { max: MAX_NOTE_CHARACTERS })}`;
}

/**
 * The shared folder a normalised, non-empty request names, spelled as in the vault: a shared folder (a pick or a folder
 * of a shared note) equal to the request, else one that folds the same for case and accents, as `vault_index` resolves
 * it; else the exact request when it lies under a pick (a folder with no note yet). Null when it names no shared folder.
 */
function resolveSearchFolder(requested: string, shared: SharedNotes): string | null {
  const isShared = (folder: string) => shared.folders.some((picked) => folder === picked || isUnderFolder(folder, picked));
  const folders = new Set(shared.folders);
  for (const note of shared.notes) {
    const segments = note.path.split("/").slice(0, -1);
    for (let length = 1; length <= segments.length; length += 1) folders.add(segments.slice(0, length).join("/"));
  }
  const candidates = [...folders].filter(isShared);
  // A folder under a pick that holds no note yet is still searchable by its exact name. No folder's name holds a control
  // character, and the database refuses some of them, after the query was already embedded.
  return matchFolder(requested, candidates) ?? (isShared(requested) && !/\p{Cc}/u.test(requested) ? requested : null);
}

export interface SearchAnswerInput {
  readonly query: string;
  readonly folder: string | null;
  readonly mode: SearchMode;
  readonly usedMeaning: boolean;
  readonly hasModel: boolean;
  readonly hits: readonly PassageHit[];
  readonly stillIndexing: { readonly indexed: number; readonly notes: number } | null;
}

/** The search answer: a header, notes on what the search could use, then the ranked passages between the markers. */
export function renderSearchAnswer(input: SearchAnswerInput): string {
  // The folder is spelled as in the vault (resolveSearchFolder), so it is data and sits between the markers.
  const scope = input.folder === null ? "" : formatMessage(copy.searchScope, { folder: wrapUntrusted(`${input.folder}/`) });
  const lines: string[] = [];
  if (input.hits.length === 0) {
    lines.push(formatMessage(copy.searchNoResults, { query: input.query, scope }));
  } else {
    const modeLabel = !input.usedMeaning ? copy.searchModeKeyword : input.mode === "meaning" ? copy.searchModeMeaning : copy.searchModeHybrid;
    const count = input.hits.length === 1 ? copy.oneHit : formatMessage(copy.manyHits, { count: input.hits.length });
    lines.push(formatMessage(copy.searchHeader, { query: input.query, mode: modeLabel, scope, count }));
  }
  if (input.mode !== "keyword" && !input.usedMeaning && (input.mode === "meaning" || input.hasModel)) lines.push(copy.searchWordsOnly);
  if (input.stillIndexing !== null) lines.push(formatMessage(copy.searchNotIndexed, input.stillIndexing));
  if (input.hits.length > 0) {
    const passages = input.hits.map((hit, index) => {
      const head = formatMessage(copy.searchHit, { rank: index + 1, path: hit.path, score: hit.score.toFixed(4) });
      return [head, ...(hit.heading === "" ? [] : [`## ${hit.heading}`]), hit.body].join("\n");
    });
    lines.push(wrapUntrusted(passages.join("\n\n")));
  }
  return lines.join("\n");
}

/** The plan's lines: its name, notes and storage copied against its caps, searches this month, notes left out. */
async function describePlan(ctx: VaultReadContext, userId: string, skippedOverLimit: number): Promise<string[]> {
  const usage = await getPlanUsage({ db: ctx.db, clock: ctx.clock, config: ctx.config }, userId);
  if (usage === null) return [];
  const { limits, totals, searches } = usage;
  const storageUsed = toMebibytes(totals.bytes);
  return [
    formatMessage(copy.statusPlan, { plan: usage.planName }),
    limits.notes === null
      ? formatMessage(copy.statusNotesUnlimited, { used: totals.notes })
      : formatMessage(copy.statusNotesLimit, { used: totals.notes, limit: limits.notes }),
    limits.storageMb === null
      ? formatMessage(copy.statusStorageUnlimited, { used: storageUsed })
      : formatMessage(copy.statusStorageLimit, { used: storageUsed, limit: limits.storageMb }),
    searches.limit === null
      ? formatMessage(copy.statusSearchesUnlimited, { used: searches.used })
      : formatMessage(copy.statusSearches, { used: searches.used, limit: searches.limit, resetsAt: formatMinute(searches.resetsAt) }),
    ...(skippedOverLimit > 0 ? [formatMessage(copy.statusOverLimit, { count: skippedOverLimit })] : []),
  ];
}

/** What a reading tool may read: the shared notes, or why it may read nothing (access ended, nothing shared yet). */
export type SharedNotesGate = { readonly kind: "ready"; readonly shared: SharedNotes } | { readonly kind: "blocked"; readonly reason: string };

/** The one gate every reading tool passes before it touches a note: ended access first, then an empty share. */
async function openSharedNotes(ctx: VaultReadContext, userId: string): Promise<SharedNotesGate> {
  const ended = await explainEndedAccess(ctx, userId);
  if (ended !== null) return { kind: "blocked", reason: ended };
  const shared = await loadSharedNotes(ctx.db, userId, ctx.storage?.keySecret ?? null);
  const blocked = await explainEmpty(ctx, userId, shared);
  return blocked === null ? { kind: "ready", shared } : { kind: "blocked", reason: blocked };
}

/** Why there is nothing to read yet, or null when there is: no store, no source, no pick, first copy running. */
async function explainEmpty(ctx: VaultReadContext, userId: string, shared: SharedNotes): Promise<string | null> {
  if (ctx.storage === null) return copy.unconfigured;
  if (shared.notes.length > 0) return null;
  if ((await findSource(ctx.db, userId)) === null) return formatMessage(copy.noSource, { panelUrl: ctx.panelUrl });
  if (shared.folders.length === 0) return formatMessage(copy.noPicks, { panelUrl: ctx.panelUrl });
  const latest = await findLatestRun(ctx.db, userId);
  if (latest?.status === "failed") return formatMessage(copy.firstSyncFailed, { panelUrl: ctx.panelUrl });
  if (latest?.status !== "succeeded") return copy.firstSync;
  return null;
}

async function describeStatus(ctx: VaultReadContext, userId: string): Promise<string> {
  const source = await findSource(ctx.db, userId);
  const shared = await loadSharedNotes(ctx.db, userId, ctx.storage?.keySecret ?? null);
  const latest = await findLatestRun(ctx.db, userId);
  const open = await findOpenRun(ctx.db, userId);
  const vaultLines = [
    source === null
      ? copy.statusNoSource
      : formatMessage(copy.statusSource, {
          name: getSourceLabel(source),
          state: source.status === "connected" ? copy.statusConnected : copy.statusDisconnected,
        }),
    shared.folders.length === 0 ? copy.statusNoFolders : formatMessage(copy.statusFolders, { folders: shared.folders.join(", ") }),
  ];
  const lines = [wrapUntrusted(vaultLines.join("\n")), formatMessage(copy.statusNotes, { count: shared.notes.length })];
  const finishedAt = latest?.finishedAt ?? null;
  lines.push(
    latest === null || finishedAt === null
      ? copy.statusNeverSynced
      : formatMessage(copy.statusLastSync, {
          time: formatMinute(finishedAt),
          outcome: latest.status === "succeeded" ? copy.statusSucceeded : formatMessage(copy.statusFailed, { code: latest.errorCode ?? "" }),
        }),
  );
  lines.push(...(await describePlan(ctx, userId, latest?.skippedOverLimit ?? 0)));
  const ended = await explainEndedAccess(ctx, userId);
  if (ended !== null) lines.push(ended);
  if (open !== null) {
    lines.push(formatMessage(copy.statusSyncing, { done: open.copied + open.removed, total: open.plannedCopies + open.plannedRemovals }));
  }
  if (ctx.storage === null) lines.push(copy.unconfigured);
  lines.push(formatMessage(copy.statusPanel, { panelUrl: ctx.panelUrl }));
  return lines.join("\n");
}
