---
change_id: adopt-guarded-fetch-and-server-options
title: "Use mcp-access's per-identity server options and security's guarded fetch instead of local copies"
status: archived
roadmap_item: null
issue: null
branch: claude/project-thread-345xxk
created: 2026-11-30
updated: 2026-11-30
archived_at: 2026-11-30
---

## Intent
Drop the two local copies the review of #67 reported as gaps in shared packages, now that the packages close them:
the hand-built MCP server factory (`src/mcp/server.ts`) and the S3 adapter's resolve-then-fetch wrapper
(`src/vault/sources/s3/public-fetch.ts`).

## Context
- `@softure-ai/mcp-access` 0.7.11: `createMcpServerFactory`'s `serverOptions` may be a function of the identity.
- `@softure-ai/security` 0.2.13: `createGuardedFetch` (signed headers, streamed body, the address pinned in the
  socket's lookup on Node) and `findHostReach`.

## Constraints
- Same tools, same tool list version, same instructions; S3 still reaches only public hosts over https.
- No release, no deploy (`release.owner: true`).

## Notes
- frame skipped: the review named both replacements.

## Done
`src/mcp/server.ts` builds both factories with `createMcpServerFactory` (instructions per identity, one context read
per request); `src/vault/sources/s3/public-fetch.ts` is gone, `s3-fetch.ts` keeps only the instance policy around
security's `createGuardedFetch`, and the connect step uses security's `findHostReach`. On Node the S3 address is now
checked in the socket's lookup (no DNS rebinding window). mcp-access 0.7.11, security 0.2.13. No release, no deploy.
