// Search over an account's passages: by words (the keyed tokens of the folded query's prefixes against the passages'
// tsvector of tokens) and by meaning (the query's vector against the passages' vectors, scanned exactly within the
// account), merged by reciprocal rank fusion so a passage that both find ranks first. Without an embedder, or when the
// model fails, the search is by words only; a misspelt word is then not found, since the stored tokens carry no letters
// to compare. A mode keeps one of the two, and the folders a caller may read are applied in every query, so the limit
// counts only passages it may return. Hits are opened with the account's key once ranked.
import type { Queryable } from "@softure-ai/db";
import type { Embedder } from "@softure-ai/llm";
import { sql, type SQL } from "drizzle-orm";
import { createAccountCipher, type AccountCipher } from "../content/account-cipher.ts";
import { buildKeywordQuery } from "./fold-for-search.ts";
import { getPassageFieldName, toVectorLiteral } from "./index-store.ts";

export interface PassageHit {
  readonly path: string;
  readonly ordinal: number;
  readonly heading: string;
  readonly body: string;
  /** The fused score; higher is better. */
  readonly score: number;
}

/** `hybrid` fuses words and meaning; `keyword` ranks by words only; `meaning` by the model only. */
export type SearchMode = "hybrid" | "keyword" | "meaning";

export interface SearchPassagesInput {
  readonly userId: string;
  /** The instance's key secret: the query's tokens and the hits' text use the account's keys. */
  readonly keySecret: string;
  readonly query: string;
  /** Null: by words only. */
  readonly embedder: Embedder | null;
  readonly limit?: number;
  /** Default hybrid. */
  readonly mode?: SearchMode;
  /**
   * The folders whose notes may be returned (a passage counts when its note lies below one of them). Omitted: every
   * passage of the account. Empty: nothing.
   */
  readonly folders?: readonly string[];
  /** The query's vector from `embedQuery`, null when there is none; the model is then not called here. */
  readonly queryVector?: readonly number[] | null;
}

export interface RankedPassages {
  readonly hits: PassageHit[];
  /** Whether the ranking by meaning took part (false without a model, when the model failed, or in keyword mode). */
  readonly usedMeaning: boolean;
}

const DEFAULT_LIMIT = 10;
/** Hits taken from each ranking before they are merged. */
const CANDIDATES = 50;
/** Reciprocal rank fusion's damping constant (the usual 60). */
const RRF_K = 60;

type RankedRow = { path: string; ordinal: number; heading: string; body: string };

export async function searchPassages(db: Queryable, input: SearchPassagesInput): Promise<PassageHit[]> {
  return (await rankPassages(db, input)).hits;
}

/** The ranked passages and whether the model took part; a meaning search without a model answers by words. */
export async function rankPassages(db: Queryable, input: SearchPassagesInput): Promise<RankedPassages> {
  const mode = input.mode ?? "hybrid";
  const scope = buildFolderScope(input.folders);
  if (scope === null) return { hits: [], usedMeaning: false };
  const cipher = createAccountCipher(input.keySecret, input.userId);
  const byMeaning = mode === "keyword" ? null : await rankByMeaning(db, input, scope);
  const rankings: RankedRow[][] = byMeaning === null ? [] : [byMeaning];
  if (mode !== "meaning" || byMeaning === null) rankings.push(await rankByWords(db, input.userId, buildTokenQuery(cipher, input.query), scope));
  const hits = fuseRankings(rankings).slice(0, input.limit ?? DEFAULT_LIMIT);
  return { hits: hits.map((hit) => openHit(cipher, hit)), usedMeaning: byMeaning !== null };
}

/** The keyword query with each prefix replaced by its token (letters only, so it needs no quoting); null without a word. */
function buildTokenQuery(cipher: AccountCipher, query: string): string | null {
  const keywordQuery = buildKeywordQuery(query);
  if (keywordQuery === null) return null;
  return [...new Set(keywordQuery.split(" | ").map((prefix) => cipher.toQueryToken(prefix.replace(/:\*$/, ""))))].join(" | ");
}

/** A ranked hit with its heading and body opened; a passage that does not open is a broken row, not a result. */
function openHit(cipher: AccountCipher, hit: PassageHit): PassageHit {
  const open = (field: "heading" | "body", sealed: string) => {
    const opened = cipher.openText(getPassageFieldName(field, hit.path, hit.ordinal), sealed);
    if (opened === null) throw new Error(`vault.passages: the ${field} of a passage does not open with this key secret`);
    return opened;
  };
  return { ...hit, heading: open("heading", hit.heading), body: open("body", hit.body) };
}

/** Reciprocal rank fusion: each ranking adds 1 / (60 + rank) to a passage. */
export function fuseRankings(rankings: readonly (readonly RankedRow[])[]): PassageHit[] {
  const hits = new Map<string, { row: RankedRow; score: number }>();
  for (const ranking of rankings) {
    ranking.forEach((row, rank) => {
      const key = `${row.path}\u0000${String(row.ordinal)}`;
      const entry = hits.get(key) ?? { row, score: 0 };
      entry.score += 1 / (RRF_K + rank + 1);
      hits.set(key, entry);
    });
  }
  return [...hits.values()]
    .sort((left, right) => right.score - left.score || left.row.path.localeCompare(right.row.path) || left.row.ordinal - right.row.ordinal)
    .map(({ row, score }) => ({ path: row.path, ordinal: row.ordinal, heading: row.heading, body: row.body, score }));
}

/** The condition on `path` for the folders (a folder boundary, as `isUnderFolder`): true when omitted, null when empty. */
function buildFolderScope(folders: readonly string[] | undefined): SQL | null {
  if (folders === undefined) return sql`TRUE`;
  if (folders.length === 0) return null;
  return sql`(${sql.join(
    folders.map((folder) => sql`starts_with(path, ${`${folder}/`})`),
    sql` OR `,
  )})`;
}

async function rankByWords(db: Queryable, userId: string, tokenQuery: string | null, scope: SQL): Promise<RankedRow[]> {
  if (tokenQuery === null) return [];
  const result = await db.execute<RankedRow>(sql`
    SELECT path, ordinal, heading, body FROM vault.passages
    WHERE user_id = ${userId} AND ${scope} AND search_vector @@ to_tsquery('simple', ${tokenQuery})
    ORDER BY ts_rank_cd(search_vector, to_tsquery('simple', ${tokenQuery})) DESC, path, ordinal
    LIMIT ${CANDIDATES}`);
  return result.rows;
}

/**
 * The query's vector; null without a model, in keyword mode, for an empty query or when the embedding failed. A caller
 * that ranks inside a transaction embeds first: a slow model must not hold a connection and its locks.
 */
export async function embedQuery(input: Pick<SearchPassagesInput, "userId" | "query" | "embedder" | "mode">): Promise<readonly number[] | null> {
  const query = input.query.trim();
  if (input.embedder === null || input.mode === "keyword" || query === "") return null;
  const embedded = await input.embedder.embedTexts({ values: [query], attributes: { userId: input.userId } });
  return embedded.ok ? (embedded.value.embeddings[0] ?? null) : null;
}

/** The ranking by meaning; null without a vector of the query. */
async function rankByMeaning(db: Queryable, input: SearchPassagesInput, scope: SQL): Promise<RankedRow[] | null> {
  const vector = input.queryVector === undefined ? await embedQuery(input) : input.queryVector;
  if (vector === null) return null;
  const result = await db.execute<RankedRow>(sql`
    SELECT path, ordinal, heading, body FROM vault.passages
    WHERE user_id = ${input.userId} AND ${scope} AND embedding IS NOT NULL
    ORDER BY embedding OPERATOR(public.<=>) ${toVectorLiteral(vector)}::public.vector, path, ordinal
    LIMIT ${CANDIDATES}`);
  return result.rows;
}
