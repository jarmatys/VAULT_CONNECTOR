---
change_id: search-by-meaning-on-workers
title: "The hosted version searches by meaning, not only by words"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The server that answers a search on Cloudflare uses the same embedding model as the jobs that build the index.

## Context

Important finding of the second review round in issue #94: on the Workers build the binding of the model was registered in one bundle and read in another, so searches would have been by words only, the status page would have shown nothing indexed, and the index run after a folder save would have replaced embedded passages. Found before the first hosted release.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The binding is kept on `globalThis` under a registered symbol, as the shared packages keep their registries.
