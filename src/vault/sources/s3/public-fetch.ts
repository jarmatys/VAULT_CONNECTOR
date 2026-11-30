// The requests to a bucket the account named go only to the public internet. The endpoint is checked when it is parsed
// (`s3-location.ts`: https, no private IP literal), but a host name can resolve to the server's own
// network, so every request first resolves the host and refuses it when any address is not public (security's RFC 6890
// rule). This is the check `@softure-ai/security` runs on Workers (its guarded requests carry no signed headers and
// return no body, so the S3 adapter cannot use them): on Workers `fetch` leaves from Cloudflare's network anyway; on
// Node a DNS answer could still change between the check and the connection. Redirects are never followed.
import { lookup } from "node:dns";
import { isIP } from "node:net";
import type { FetchFunction } from "@softure-ai/core";
import { isPublicAddress, type ResolveHost } from "@softure-ai/security/server";

export type HostReach = "public" | "private" | "unresolved";

/** A request refused before it was sent; the fetch rejects with it, as with any network failure. */
export class BlockedEndpointError extends Error {
  constructor(hostname: string, reason: Exclude<HostReach, "public"> | "not_https") {
    super(`Refusing a request to ${hostname}: ${reason}`);
    this.name = "BlockedEndpointError";
  }
}

/** Every address of a host, from the runtime's `node:dns`, the resolver `@softure-ai/security` uses on Node and Workers. */
const resolveWithDns: ResolveHost = (hostname, family, callback) => {
  lookup(hostname, { all: true, family }, callback);
};

/** Whether every address the host resolves to is public; an IP literal is checked as it is. */
export async function findHostReach(hostname: string, resolveHost: ResolveHost = resolveWithDns): Promise<HostReach> {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) !== 0) return isPublicAddress(host) ? "public" : "private";
  const addresses = await new Promise<readonly string[] | null>((resolve) => {
    resolveHost(host, 0, (error, found) => {
      resolve(error === null ? found.map((entry) => entry.address) : null);
    });
  });
  if (addresses === null || addresses.length === 0) return "unresolved";
  return addresses.every((address) => isPublicAddress(address)) ? "public" : "private";
}

/**
 * A fetch that sends a request only to `https` on a host whose every address is public. `publicHosts` are hosts the
 * caller has just found public, so they are not resolved again.
 */
export function createPublicEndpointFetch(
  options: { readonly fetch?: FetchFunction; readonly resolveHost?: ResolveHost; readonly publicHosts?: Iterable<string> } = {},
): FetchFunction {
  const send: FetchFunction = options.fetch ?? ((input, init) => fetch(input, init));
  // A host found public is not resolved again by this fetch (one adapter, one step): a lookup per file read would
  // double the requests of a step. A refused host is looked up again on the next request.
  const publicHosts = new Set<string>(options.publicHosts);
  return async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input.toString());
    if (url.protocol !== "https:") throw new BlockedEndpointError(url.hostname, "not_https");
    if (!publicHosts.has(url.hostname)) {
      const reach = await findHostReach(url.hostname, options.resolveHost);
      if (reach !== "public") throw new BlockedEndpointError(url.hostname, reach);
      publicHosts.add(url.hostname);
    }
    return send(input, { ...init, redirect: "manual" });
  };
}

/** The fetch the S3 adapter uses: guarded unless this instance allows private endpoints (a self-hosted MinIO). */
export function selectS3Fetch(input: {
  readonly allowPrivateEndpoints: boolean;
  readonly fetch?: FetchFunction;
  readonly resolveHost?: ResolveHost;
  readonly publicHosts?: Iterable<string>;
}): FetchFunction | undefined {
  if (input.allowPrivateEndpoints) return input.fetch;
  return createPublicEndpointFetch({
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
    ...(input.resolveHost === undefined ? {} : { resolveHost: input.resolveHost }),
    ...(input.publicHosts === undefined ? {} : { publicHosts: input.publicHosts }),
  });
}
