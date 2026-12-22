// The fetch of the S3 adapter. A bucket the account named is reached only on the public internet: security's guarded
// fetch sends to `https` on the endpoint's own port only, to a host whose every address is public, never follows a redirect, and on
// Node checks the address in the socket's own lookup (no DNS rebinding window). An instance that allows private
// endpoints (a self-hosted MinIO) sends without the guard.
import type { FetchFunction } from "@softure-ai/core";
import { createGuardedFetch, type ResolveHost } from "@softure-ai/security/server";

const HTTPS_PORT = 443;

/** The fetch the S3 adapter uses: guarded unless this instance allows private endpoints. */
export function selectS3Fetch(input: {
  readonly allowPrivateEndpoints: boolean;
  /** Where the bucket lives: the only port the guard lets through (a store may listen on another one than 443). */
  readonly endpoint: URL;
  /** A fake S3 in tests: the guard then checks the host before the request, as it does on Workers. */
  readonly fetch?: FetchFunction;
  readonly resolveHost?: ResolveHost;
  /** Hosts the caller has just found public, not resolved again where the check runs before the request. */
  readonly publicHosts?: Iterable<string>;
}): FetchFunction | undefined {
  if (input.allowPrivateEndpoints) return input.fetch;
  return createGuardedFetch(
    { allowedPorts: [input.endpoint.port === "" ? HTTPS_PORT : Number(input.endpoint.port)], ...(input.publicHosts === undefined ? {} : { knownPublicHosts: input.publicHosts }) },
    {
      ...(input.fetch === undefined ? {} : { fetch: input.fetch, pinLookup: false }),
      ...(input.resolveHost === undefined ? {} : { resolveHost: input.resolveHost }),
    },
  );
}
