// The S3 adapter of the vault source interface: an S3-compatible bucket (R2, MinIO, B2, Wasabi, AWS) read with a
// read-only key pair, path-style, signed with SigV4. A bucket has no history, so the cursor is a hash of the vault's
// listing (every key with its ETag): it moves when any note is added, changed, renamed or removed, and the five-minute
// check notices that without a push webhook. Listing costs one request per 1 000 objects; the adapter keeps the listing
// it made for its own lifetime (one sync step), so the cursor and the tree of one step share it. A read names the
// version it expects (`If-Match`), so an object changed after the listing reads as gone until the next check.
import { ok, requestBytes, type Clock, type FetchFunction, type HttpBytesFailure } from "@softure-ai/core";
import { EMPTY_PAYLOAD_SHA256, encodeRfc3986, signRequest, type SigV4Credentials } from "@softure-ai/files/server";
import { createListingReads, keepFirstSuccess, sortByPath, toListingCursor } from "../listing.ts";
import { toSourceFailure, type SourceErrorCode, type SourceFile, type SourceResult, type SourceSnapshot, type VaultSource } from "../source.ts";
import { parseListObjectsPage } from "./s3-listing.ts";
import type { S3Location } from "./s3-location.ts";

/** At most this many listed objects (50 full pages); a larger bucket answers `source.too_large`. */
const DEFAULT_MAX_OBJECTS = 50_000;
/** The largest note or attachment one call reads, as for git. */
const DEFAULT_MAX_FILE_BYTES = 25 * 1024 * 1024;
/** One ListObjectsV2 page holds at most 1 000 keys. */
const PAGE_SIZE = 1000;
/** Pages read per full page the object cap allows: room for a store that answers short pages, never an endless listing. */
const SHORT_PAGE_ALLOWANCE = 2;
/** S3's own limit of a key, in bytes; an object with a longer one is no file of a vault. */
const MAX_KEY_BYTES = 1024;
/** The version column's limit; an ETag is far shorter. */
const MAX_ETAG_LENGTH = 200;
/** What the names and versions of one listing may hold together: ample for the object cap, far below an isolate's memory. */
const MAX_LISTING_CHARS = 16 * 1024 * 1024;
/** A whole listing ends within this long, however slowly the endpoint answers each page. */
const MAX_LISTING_MS = 60_000;
/** A listing page is XML of at most ~1 000 entries; 4 MB is ample. */
const MAX_PAGE_BYTES = 4 * 1024 * 1024;

export interface S3SourceOptions {
  readonly location: S3Location;
  readonly credentials: SigV4Credentials;
  readonly fetch?: FetchFunction;
  readonly clock?: Clock;
  readonly maxObjects?: number;
  readonly maxFileBytes?: number;
}

export function createS3Source(options: S3SourceOptions): VaultSource & { readonly probe: () => Promise<SourceResult<void>> } {
  const { location } = options;
  const keyPrefix = location.prefix === "" ? "" : `${location.prefix}/`;
  const maxObjects = options.maxObjects ?? DEFAULT_MAX_OBJECTS;
  const now = (): Date => options.clock?.now() ?? new Date();

  function objectUrl(key: string, query: Readonly<Record<string, string>> = {}): URL {
    const path = key === "" ? "" : key.split("/").map(encodeRfc3986).join("/");
    const url = new URL(`${location.endpoint.pathname}${encodeRfc3986(location.bucket)}/${path}`, location.endpoint.origin);
    // The query as sent is the query as signed: RFC 3986 encoding, never `+` for a space.
    const pairs = Object.entries(query).map(([name, value]) => `${encodeRfc3986(name)}=${encodeRfc3986(value)}`);
    url.search = pairs.length === 0 ? "" : `?${pairs.join("&")}`;
    return url;
  }

  async function get(url: URL, input: { readonly headers?: Readonly<Record<string, string>>; readonly maxBytes: number }): Promise<SourceResult<Uint8Array>> {
    const headers = signRequest({
      method: "GET",
      url,
      headers: input.headers ?? {},
      payloadSha256: EMPTY_PAYLOAD_SHA256,
      region: location.region,
      credentials: options.credentials,
      date: now(),
    });
    // fetch sets Host itself from the URL, the same value that was signed.
    const sent: Record<string, string> = { ...headers };
    delete sent.host;
    const answer = await requestBytes({
      url,
      headers: sent,
      maxBytes: input.maxBytes,
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
      ...(options.clock === undefined ? {} : { clock: options.clock }),
    });
    return answer.ok ? ok(answer.value.bytes) : toFailure(answer);
  }

  async function listPage(token: string | null, maxKeys: number): Promise<SourceResult<ReturnType<typeof parseListObjectsPage> & object>> {
    const query: Record<string, string> = { "list-type": "2", "max-keys": String(maxKeys), prefix: keyPrefix };
    if (token !== null) query["continuation-token"] = token;
    const body = await get(objectUrl("", query), { maxBytes: MAX_PAGE_BYTES });
    if (!body.ok) return body;
    const page = parseListObjectsPage(new TextDecoder().decode(body.value));
    return page === null ? toSourceFailure("source.unexpected") : ok(page);
  }

  async function listAll(): Promise<SourceResult<SourceSnapshot>> {
    const files: SourceFile[] = [];
    const maxPages = Math.ceil(maxObjects / PAGE_SIZE) * SHORT_PAGE_ALLOWANCE;
    const startedAt = now().getTime();
    let listed = 0;
    let listedChars = 0;
    let pages = 0;
    let token: string | null = null;
    do {
      if (pages >= maxPages) return toSourceFailure("source.too_large");
      if (now().getTime() - startedAt >= MAX_LISTING_MS) return toSourceFailure("source.unavailable");
      const page = await listPage(token, PAGE_SIZE);
      if (!page.ok) return page;
      pages += 1;
      listed += page.value.objects.length;
      for (const object of page.value.objects) {
        listedChars += object.key.length + object.etag.length;
        if (listedChars > MAX_LISTING_CHARS) return toSourceFailure("source.too_large");
        if (object.key.length > MAX_KEY_BYTES || Buffer.byteLength(object.key) > MAX_KEY_BYTES || object.etag.length > MAX_ETAG_LENGTH) continue;
        // Folder markers (`Notes/`) and keys outside the prefix are not files of the vault.
        if (!object.key.startsWith(keyPrefix) || object.key.endsWith("/")) continue;
        files.push({ path: object.key.slice(keyPrefix.length), version: object.etag, size: object.size });
      }
      if (listed > maxObjects) return toSourceFailure("source.too_large");
      token = page.value.nextToken;
    } while (token !== null);
    sortByPath(files);
    return ok({ cursor: toListingCursor("s3", files), files });
  }

  return {
    kind: "s3",
    ...createListingReads(keepFirstSuccess(listAll)),

    async readFile(file) {
      return get(objectUrl(`${keyPrefix}${file.path}`), { headers: { "if-match": `"${file.version}"` }, maxBytes: options.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES });
    },

    /** One listing call of one key: whether the endpoint, the bucket and the keys answer, before anything is stored. */
    async probe() {
      const page = await listPage(null, 1);
      return page.ok ? ok(undefined) : page;
    },
  };
}

/**
 * core's HTTP failure as a source code: 404 (no bucket or object) and 412 (changed since the listing) not found;
 * 401/403 disconnected (keys refused or revoked); 429 and 503 (S3's SlowDown) rate limited; other 5xx and the network
 * unavailable; 409 and anything else unexpected.
 */
function toFailure(answer: HttpBytesFailure): SourceResult<never> {
  const retryAfter = "retryAfterSeconds" in answer ? answer.retryAfterSeconds : null;
  if (answer.status === 404 || answer.status === 412) return toSourceFailure("source.not_found");
  if (answer.status === 503 || answer.error === "core.http_rate_limited") return toSourceFailure("source.rate_limited", retryAfter);
  const code: SourceErrorCode = toCode(answer);
  return toSourceFailure(code, retryAfter);
}

function toCode(answer: HttpBytesFailure): SourceErrorCode {
  switch (answer.error) {
    case "core.http_refused":
      return answer.status === 401 || answer.status === 403 ? "source.disconnected" : "source.unexpected";
    case "core.http_too_large":
      return "source.too_large";
    case "core.http_unreachable":
    case "core.http_unavailable":
      return "source.unavailable";
    default:
      return "source.unexpected";
  }
}
