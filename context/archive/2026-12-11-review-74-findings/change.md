---
change_id: review-74-findings
title: "Quality and security review #74: every finding fixed"
status: archived
roadmap_item: null
issue: 74
branch: claude/project-thread-5bybyk
created: 2026-12-11
updated: 2026-12-11
archived_at: 2026-12-11
---

## Intent

Fix every finding of the quality and security review in issue #74 (issues #75 to #79 and its seven minor items), then
run the same review again and repeat until every report is clean, as the owner asked. No release, no deploy.

## Context

- #75: the security headers were set only on the OAuth consent page.
- #76: `npm audit` listed a critical and high advisories in the build tools (wrangler, miniflare, cross-spawn, ws)
  and moderate ones at runtime through `css-what` (via `node-html-parser` in `@softure-ai/security`, `seo`, `files`)
  and `terser` (via `@opennextjs/aws`).
- #77: a stored source whose credentials no longer open (a replaced `VAULT_SOURCE_KEYS`) looked like an
  unconfigured instance and was not logged.
- #78: `recordSourceCheck` could mark a source the account had just replaced as disconnected.
- #79: the three reading MCP tools repeated the same gate; the folder name in the search header sat outside the
  untrusted markers.
- Minor: dead exports, duplicated fake fetches, link-error readers and link-state code, unchecked casts in
  `store.ts`, missing tests for `cutNote` and `sync-socket.ts`, a 60 ms sleep in a negative check, an unlogged
  malformed frame, undocumented `VAULT_S3_ALLOW_PRIVATE_ENDPOINTS` and plain-text note copies.

## Constraints

- A gap any app would hit goes into `@softure-ai/*` directly (AGENTS.md): the response headers are
  `@softure-ai/security` 0.2.15 (SOFTURE/AI PR #1737), released before this repository uses it.
- Every fixed bug starts with a test that fails without the fix.
- No release, no deploy (`release.owner: true`).

## Notes

- Research and frame skipped as separate steps: the review in #74 is the research (each finding re-checked at the
  head in research.md); the framing is the review's own.
