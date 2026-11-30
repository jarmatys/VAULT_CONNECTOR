// Where an S3-compatible vault lives, as the account typed it: the endpoint, the region, the bucket and the prefix of the
// vault inside it. The endpoint is a URL the server will call, so it is checked before anything is sent: `https` only,
// no credentials in it, and no loopback, private or link-local address (a request forged towards the server's own
// network). A self-hosted instance whose bucket sits on its own network (a local MinIO), and the tests, opt in with
// `allowPrivateEndpoints`.
import { err, ok, type Result } from "@softure-ai/core";
import { isPublicAddress } from "@softure-ai/security/server";

export interface S3Location {
  /** Origin and an optional base path, always ending with `/`; objects are `<endpoint><bucket>/<prefix>/<path>`. */
  readonly endpoint: URL;
  readonly region: string;
  readonly bucket: string;
  /** The vault's folder in the bucket, `/`-separated without leading or trailing `/`; empty for the bucket's root. */
  readonly prefix: string;
}

export interface S3LocationInput {
  readonly endpoint: string;
  readonly region: string;
  readonly bucket: string;
  readonly prefix: string;
}

export type S3LocationErrorCode = "vault.s3_endpoint_invalid" | "vault.s3_endpoint_private" | "vault.s3_region_invalid" | "vault.s3_bucket_invalid" | "vault.s3_prefix_invalid";

/** Most S3-compatible stores take `auto` (R2) or ignore the region; AWS needs the bucket's own. */
export const DEFAULT_S3_REGION = "auto";

const REGION = /^[a-z0-9][a-z0-9-]{0,31}$/;
/** S3's rule, a little wider (some stores allow capitals and underscores). */
const BUCKET = /^[A-Za-z0-9][A-Za-z0-9._-]{1,61}[A-Za-z0-9]$/;
const MAX_PREFIX_LENGTH = 512;

export function parseS3Location(input: S3LocationInput, options: { readonly allowPrivateEndpoints: boolean }): Result<S3Location, S3LocationErrorCode> {
  const endpoint = parseEndpoint(input.endpoint.trim(), options.allowPrivateEndpoints);
  if (!endpoint.ok) return endpoint;
  const region = input.region.trim() === "" ? DEFAULT_S3_REGION : input.region.trim().toLowerCase();
  if (!REGION.test(region)) return err("vault.s3_region_invalid");
  const bucket = input.bucket.trim();
  if (!BUCKET.test(bucket) || bucket.includes("..")) return err("vault.s3_bucket_invalid");
  const prefix = normalizePrefix(input.prefix);
  if (prefix === null) return err("vault.s3_prefix_invalid");
  return ok({ endpoint: endpoint.value, region, bucket, prefix });
}

/** A short name of the location for the panel and the assistant: `bucket/prefix at host`. */
export function describeS3Location(location: Pick<S3Location, "bucket" | "prefix"> & { readonly endpoint: URL | string }): string {
  const host = typeof location.endpoint === "string" ? new URL(location.endpoint).host : location.endpoint.host;
  const path = location.prefix === "" ? location.bucket : `${location.bucket}/${location.prefix}`;
  return `${path} (${host})`;
}

function parseEndpoint(value: string, allowPrivate: boolean): Result<URL, "vault.s3_endpoint_invalid" | "vault.s3_endpoint_private"> {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return err("vault.s3_endpoint_invalid");
  }
  const isHttp = url.protocol === "http:";
  if ((url.protocol !== "https:" && !isHttp) || url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    return err("vault.s3_endpoint_invalid");
  }
  if (!allowPrivate && (isHttp || isPrivateHost(url.hostname))) return err(isHttp ? "vault.s3_endpoint_invalid" : "vault.s3_endpoint_private");
  // Any other port would let the form probe services that are not S3 (`URL.port` is empty for 443 on https).
  if (!allowPrivate && url.port !== "") return err("vault.s3_endpoint_invalid");
  if (!url.pathname.endsWith("/")) url.pathname = `${url.pathname}/`;
  return ok(url);
}

function normalizePrefix(value: string): string | null {
  const trimmed = value.trim().replace(/^\/+/, "").replace(/\/+$/, "");
  if (trimmed === "") return "";
  if (trimmed.length > MAX_PREFIX_LENGTH) return null;
  const segments = trimmed.split("/");
  const isValid = segments.every((segment) => segment !== "" && segment !== "." && segment !== ".." && !hasControlOrBackslash(segment));
  return isValid ? trimmed : null;
}

function hasControlOrBackslash(value: string): boolean {
  return [...value].some((char) => {
    const code = char.charCodeAt(0);
    return code < 0x20 || code === 0x7f || char === "\\";
  });
}

/**
 * Whether a URL's host names the server's own network: `localhost`, a single label or an internal suffix, or an IP
 * literal that is not a public address (security's RFC 6890 rule: loopback, private, link-local, carrier-grade NAT,
 * unique-local, IPv4 inside IPv6 and the other special-purpose ranges).
 */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (host.includes(":") || /^\d+(\.\d+){3}$/.test(host)) return !isPublicAddress(host);
  if (!host.includes(".")) return true;
  return host === "localhost" || /\.(localhost|local|internal|lan|home\.arpa)$/.test(host);
}
