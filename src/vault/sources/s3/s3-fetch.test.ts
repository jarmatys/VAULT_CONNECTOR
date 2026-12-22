// The S3 adapter's fetch: guarded by security's `createGuardedFetch` unless the instance allows private endpoints.
import type { FetchFunction } from "@softure-ai/core";
import { GuardedFetchError, type ResolveHost } from "@softure-ai/security/server";
import { describe, expect, it } from "vitest";
import { selectS3Fetch } from "./s3-fetch.ts";

const ENDPOINT = new URL("https://s3.fictional-store.test/");

function resolveTo(...addresses: string[]): ResolveHost {
  return (_host, _family, done) => {
    done(null, addresses.map((address) => ({ address, family: address.includes(":") ? 6 : 4 })));
  };
}

function createRecordingFetch() {
  const sent: { url: string; redirect: RequestRedirect | undefined }[] = [];
  const fetch: FetchFunction = (input, init) => {
    sent.push({ url: input.toString(), redirect: init.redirect });
    return Promise.resolve(new Response("ok"));
  };
  return { fetch, sent };
}

describe("selectS3Fetch", () => {
  it("keeps the given fetch when the instance allows private endpoints", () => {
    const { fetch } = createRecordingFetch();

    expect(selectS3Fetch({ endpoint: ENDPOINT, allowPrivateEndpoints: true, fetch })).toBe(fetch);
    expect(selectS3Fetch({ endpoint: ENDPOINT, allowPrivateEndpoints: true })).toBeUndefined();
  });

  it("sends to a public host without following redirects", async () => {
    const { fetch, sent } = createRecordingFetch();
    const guarded = selectS3Fetch({ endpoint: ENDPOINT, allowPrivateEndpoints: false, fetch, resolveHost: resolveTo("8.8.8.8") });

    expect(await (await guarded?.("https://s3.fictional-store.test/notes?list-type=2", { method: "GET" }))?.text()).toBe("ok");
    expect(sent).toEqual([{ url: "https://s3.fictional-store.test/notes?list-type=2", redirect: "manual" }]);
  });

  it.each([
    ["a host that resolves to a private address", "https://s3.fictional-store.test/", resolveTo("127.0.0.1"), "security.outbound_blocked"],
    ["plain http", "http://s3.fictional-store.test/", resolveTo("8.8.8.8"), "security.outbound_invalid_url"],
  ])("refuses %s before sending anything", async (_case, url, resolveHost, code) => {
    const { fetch, sent } = createRecordingFetch();
    const guarded = selectS3Fetch({ endpoint: ENDPOINT, allowPrivateEndpoints: false, fetch, resolveHost });

    await expect(guarded?.(url, { method: "GET" })).rejects.toMatchObject({ code });
    await expect(guarded?.(url, { method: "GET" })).rejects.toBeInstanceOf(GuardedFetchError);
    expect(sent).toEqual([]);
  });

  it("reaches a store on the endpoint's own port and no other", async () => {
    const { fetch, sent } = createRecordingFetch();
    const endpoint = new URL("https://s3.fictional-store.test:9000/");
    const guarded = selectS3Fetch({ endpoint, allowPrivateEndpoints: false, fetch, resolveHost: resolveTo("8.8.8.8") });

    expect(await (await guarded?.("https://s3.fictional-store.test:9000/notes", { method: "GET" }))?.text()).toBe("ok");
    await expect(guarded?.("https://s3.fictional-store.test/notes", { method: "GET" })).rejects.toMatchObject({ code: "security.outbound_blocked" });
    expect(sent).toHaveLength(1);
  });

  it("does not resolve a host the caller has just found public", async () => {
    const { fetch, sent } = createRecordingFetch();
    let lookups = 0;
    const resolveHost: ResolveHost = (host, family, done) => {
      lookups += 1;
      resolveTo("8.8.8.8")(host, family, done);
    };
    const guarded = selectS3Fetch({ endpoint: ENDPOINT, allowPrivateEndpoints: false, fetch, resolveHost, publicHosts: ["s3.fictional-store.test"] });

    await guarded?.("https://s3.fictional-store.test/a", { method: "GET" });

    expect(lookups).toBe(0);
    expect(sent).toHaveLength(1);
  });
});
