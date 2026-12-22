---
change_id: hosted-database-reads-are-fresh
title: "A release refuses a database connection that caches reads"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The hosted version always reads what it has just written: sessions, shared folders and the sync's own state.

## Context

Important finding of the fifth review round in issue #94. Hyperdrive answers a repeated read from its cache for a minute by default, and no write clears it (developers.cloudflare.com/hyperdrive/concepts/query-caching). The guide's command left caching on. Nothing hosted runs yet.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The guide creates the configuration with `--caching-disabled` and says why.
- `scripts/deploy/wrangler.ts` reads the configuration before a deploy and refuses one that caches, or one it cannot read.
