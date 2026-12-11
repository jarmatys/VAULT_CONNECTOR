import { describe, expect, it } from "vitest";
import { createFakeHostFetch } from "./fake-host-fetch.ts";

function recordingFetch() {
  const urls: string[] = [];
  const fetchImpl = (input: string | URL) => {
    urls.push(input.toString());
    return Promise.resolve(new Response("ok"));
  };
  return { urls, fetchImpl };
}

describe("a fetch pointed at a local fake", () => {
  it("rewrites a listed host's HTTPS request with its path and query", async () => {
    const { urls, fetchImpl } = recordingFetch();
    const fake = createFakeHostFetch({ hosts: ["api.example.test"], toFakeBase: (host) => `http://127.0.0.1:4000/fake/${host}`, fetchImpl });
    await fake("https://api.example.test/v1/files?cursor=a%20b", {});
    expect(urls).toEqual(["http://127.0.0.1:4000/fake/api.example.test/v1/files?cursor=a%20b"]);
  });

  it("passes other hosts, plain HTTP and look-alike hosts on unchanged", async () => {
    const { urls, fetchImpl } = recordingFetch();
    const fake = createFakeHostFetch({ hosts: ["api.example.test"], toFakeBase: () => "http://127.0.0.1:4000", fetchImpl });
    await fake("https://other.example.test/x", {});
    await fake("http://api.example.test/x", {});
    await fake("https://api.example.test.attacker.test/x", {});
    expect(urls).toEqual(["https://other.example.test/x", "http://api.example.test/x", "https://api.example.test.attacker.test/x"]);
  });
});
