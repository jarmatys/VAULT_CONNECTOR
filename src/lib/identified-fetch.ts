// The `fetch` for services that refuse a request without a `User-Agent` (GitHub's API and Resend answer it 403). Node
// adds one by itself; the Workers runtime adds none, so a call that works self-hosted would fail on the hosted version.
import type { FetchFunction } from "@softure-ai/core";

const USER_AGENT = "VaultConnector";

/** A request's options with the product's `user-agent`, unless they name one. */
export function withUserAgent(init: RequestInit = {}): RequestInit {
  const headers = new Headers(init.headers);
  if (!headers.has("user-agent")) headers.set("user-agent", USER_AGENT);
  return { ...init, headers };
}

/** `base` (the platform's own by default) with the product's `user-agent` on every request that names none. */
export function createIdentifiedFetch(base?: FetchFunction): FetchFunction {
  return (input, init) => (base === undefined ? fetch(input, withUserAgent(init)) : base(input, withUserAgent(init)));
}
