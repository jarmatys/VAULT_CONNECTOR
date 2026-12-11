// The one shape behind every end-to-end fake of an outside service: a `fetch` that sends HTTPS requests for the
// service's hosts to a local fake (loopback only, checked where the fake origin is read) and every other request on
// unchanged. Production never builds one; its `fetch` is the platform's own.
import type { FetchFunction } from "@softure-ai/core";

export interface FakeHostFetchOptions {
  /** The service's hosts, as the real requests name them. */
  readonly hosts: readonly string[];
  /** Where a host's requests go on the fake, without a trailing slash: the path and query are appended as they are. */
  readonly toFakeBase: (host: string) => string;
  readonly fetchImpl?: FetchFunction;
}

/** A `fetch` that rewrites `https://<host>/<path>?<query>` to `<toFakeBase(host)>/<path>?<query>` for the listed hosts. */
export function createFakeHostFetch(options: FakeHostFetchOptions): FetchFunction {
  const hosts: ReadonlySet<string> = new Set(options.hosts);
  const fetchImpl = options.fetchImpl ?? ((input, init) => fetch(input, init));
  return (input, init) => {
    const url = new URL(typeof input === "string" ? input : input.toString());
    if (url.protocol !== "https:" || !hosts.has(url.hostname)) return fetchImpl(input, init);
    return fetchImpl(`${options.toFakeBase(url.hostname)}${url.pathname}${url.search}`, init);
  };
}
