# Research: adopt-guarded-fetch-and-server-options

## Findings
- `src/mcp/server.ts` repeats `createMcpServerFactory` by hand (measure once, drop a failed measurement,
  `toolListVersion`, strict input, title) only because the instructions carry the account's vault description.
  Callers: `src/app/api/mcp/route.ts` (`createServer` + `toolListVersion`), `src/docs/agent-ready-routes.ts`, tests.
- `getVaultReadContext` builds a fresh context per call, so the instructions and the tools should share one read per
  request.
- `src/vault/sources/s3/public-fetch.ts`: `findHostReach`, `createPublicEndpointFetch` (https only, every address
  public, redirect manual, a public host remembered), `selectS3Fetch` (the instance policy). Users: `connect.ts`
  (reach before the probe, then the probe's fetch), `open-source.ts`.
- Security 0.2.13 covers all of it; the only app-specific part left is `selectS3Fetch`.

## Options
1. Replace both copies with the package APIs and keep `selectS3Fetch` as the app's policy.

Recommendation: option 1.
