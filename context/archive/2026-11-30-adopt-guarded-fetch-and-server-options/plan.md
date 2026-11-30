# Plan: adopt-guarded-fetch-and-server-options

## Approach
- Bump `@softure-ai/mcp-access` to ^0.7.11 and `@softure-ai/security` to ^0.2.13.
- `server.ts`: one private `createVaultFactory` over `createMcpServerFactory` (name, title, release, strict input);
  the account factory passes `serverOptions: async (identity) => ({ instructions })` and shares one context promise
  per request through a `WeakMap` keyed by the identity object; discovery passes fixed instructions.
- `s3/s3-fetch.ts` replaces `public-fetch.ts`: `selectS3Fetch` over `createGuardedFetch` (a test fetch takes the
  check-before-request path); `connect.ts` takes `findHostReach` from security.

## Phases
### Phase 1: adopt both (test-after: behaviour unchanged, covered by the existing suites)
- Done when: typecheck, lint and the full `npm test` pass, the MCP endpoint and catalog tests and the S3 connect tests
  included, plus the new `s3-fetch.test.ts`.

## Decisions (auto)
- The context shared per request by the identity object: the package passes the same identity to the options and to
  the tool registration, and the measurement never reads the context.

## Progress
- [x] Phase 1: adopt both (`npx tsc --noEmit` clean; ESLint on `src/mcp` and `src/vault/sources` zero warnings;
  `npx vitest run src/mcp src/vault/sources src/docs src/vault/erase` 367 passed; full suite in pre-push)
