// The guarded fetch of the S3 adapter: a request goes only to https on port 443 of a host whose every address is
// public; anything else is refused before the request, and redirects are never followed.
import type { FetchFunction } from "@softure-ai/core";
import type { ResolveHost } from "@softure-ai/security/server";
import { describe, expect, it } from "vitest";
import { BlockedEndpointError, createPublicEndpointFetch, findHostReach, selectS3Fetch } from "./public-fetch.ts";

function resolveTo(...addresses: string[]): ResolveHost {
  return (_host, _family, done) => {
    done(null, addresses.map((address) => ({ address, family: address.includes(":") ? 6 : 4 })));
  };
}

const unresolvable: ResolveHost = (host, _family, done) => {
  done(new Error(`getaddrinfo ENOTFOUND ${host}`), []);
};

function createRecordingFetch() {
  const sent: { url: string; redirect: RequestRedirect | undefined }[] = [];
  const fetch: FetchFunction = (input, init) => {
    sent.push({ url: input.toString(), redirect: init.redirect });
    return Promise.resolve(new Response("ok"));
  };
  return { fetch, sent };
}

describe("findHostReach", () => {
  it("is public only when every address is public", async () => {
    expect(await findHostReach("s3.fictional-store.test", resolveTo("8.8.8.8", "2606:4700::1"))).toBe("public");
    expect(await findHostReach("s3.fictional-store.test", resolveTo("8.8.8.8", "10.0.0.5"))).toBe("private");
    expect(await findHostReach("s3.fictional-store.test", resolveTo("169.254.169.254"))).toBe("private");
    expect(await findHostReach("s3.fictional-store.test", resolveTo("fd00::1"))).toBe("private");
  });

  it("is unresolved when the name has no address", async () => {
    expect(await findHostReach("s3.fictional-store.test", unresolvable)).toBe("unresolved");
    expect(await findHostReach("s3.fictional-store.test", resolveTo())).toBe("unresolved");
  });

  it("checks an IP literal as it is, without resolving it", async () => {
    expect(await findHostReach("[::1]", unresolvable)).toBe("private");
    expect(await findHostReach("8.8.8.8", unresolvable)).toBe("public");
  });
});

describe("createPublicEndpointFetch", () => {
  it("sends a request to a public host without following redirects", async () => {
    const { fetch, sent } = createRecordingFetch();
    const guarded = createPublicEndpointFetch({ fetch, resolveHost: resolveTo("8.8.8.8") });

    const answer = await guarded("https://s3.fictional-store.test/notes?list-type=2", { method: "GET" });

    expect(await answer.text()).toBe("ok");
    expect(sent).toEqual([{ url: "https://s3.fictional-store.test/notes?list-type=2", redirect: "manual" }]);
  });

  it("resolves a public host once per fetch and a refused host again on every request", async () => {
    const { fetch } = createRecordingFetch();
    let lookups = 0;
    let addresses = ["10.0.0.5"];
    const resolveHost: ResolveHost = (host, family, done) => {
      lookups += 1;
      resolveTo(...addresses)(host, family, done);
    };
    const guarded = createPublicEndpointFetch({ fetch, resolveHost });

    await expect(guarded("https://s3.fictional-store.test/a", { method: "GET" })).rejects.toBeInstanceOf(BlockedEndpointError);
    addresses = ["8.8.8.8"];
    await guarded("https://s3.fictional-store.test/a", { method: "GET" });
    await guarded("https://s3.fictional-store.test/b", { method: "GET" });
    await guarded("https://s3.fictional-store.test/c", { method: "GET" });

    expect(lookups).toBe(2);
  });

  it.each([
    ["a host that resolves to a private address", "https://s3.fictional-store.test/notes", resolveTo("192.168.1.10")],
    ["a host that does not resolve", "https://s3.fictional-store.test/notes", unresolvable],
    ["plain http", "http://s3.fictional-store.test/notes", resolveTo("8.8.8.8")],
    ["another port", "https://s3.fictional-store.test:9000/notes", resolveTo("8.8.8.8")],
  ])("refuses %s before sending anything", async (_case, url, resolveHost) => {
    const { fetch, sent } = createRecordingFetch();
    const guarded = createPublicEndpointFetch({ fetch, resolveHost });

    await expect(guarded(url, { method: "GET" })).rejects.toBeInstanceOf(BlockedEndpointError);
    expect(sent).toEqual([]);
  });
});

describe("selectS3Fetch", () => {
  it("keeps the given fetch when the instance allows private endpoints, and guards it otherwise", async () => {
    const { fetch, sent } = createRecordingFetch();
    expect(selectS3Fetch({ allowPrivateEndpoints: true, fetch })).toBe(fetch);

    const guarded = selectS3Fetch({ allowPrivateEndpoints: false, fetch, resolveHost: resolveTo("127.0.0.1") });
    await expect(guarded?.("https://s3.fictional-store.test/", { method: "GET" })).rejects.toBeInstanceOf(BlockedEndpointError);
    expect(sent).toEqual([]);
  });
});
