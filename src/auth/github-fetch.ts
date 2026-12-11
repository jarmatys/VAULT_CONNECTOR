// The `fetch` GitHub sign-in calls go through. In production it is the platform's own; end-to-end tests point the
// token exchange and the two API reads at a local fake GitHub (`githubFakeOrigin`, loopback only), because the server
// under test cannot reach a GitHub that knows the test's accounts.
import type { FetchFunction } from "@softure-ai/core";
import { createFakeHostFetch } from "../lib/fake-host-fetch.ts";

/** The GitHub hosts the sign-in calls; each maps to a path prefix on the fake (`<origin>/github.com/...`). */
const GITHUB_HOSTS = ["github.com", "api.github.com"];

/**
 * A `fetch` that sends requests for GitHub's hosts to the fake at `fakeOrigin` (`https://api.github.com/user` becomes
 * `<fakeOrigin>/api.github.com/user`) and every other request on unchanged.
 */
export function createGithubFakeFetch(fakeOrigin: string, fetchImpl?: FetchFunction): FetchFunction {
  return createFakeHostFetch({ hosts: GITHUB_HOSTS, toFakeBase: (host) => `${fakeOrigin}/${host}`, fetchImpl });
}
