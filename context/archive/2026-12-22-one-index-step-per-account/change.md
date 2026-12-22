---
change_id: one-index-step-per-account
title: "One index step per account at a time, and no sync step lost to a merge"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

Every passage is embedded once, and a push or a next step is never swallowed by a step that is still running.

## Context

Important finding of the second review round in issue #94: two index steps of one account could run side by side and send the same notes to the paid model twice. Two minor findings of the same kind in the sync: a push merged into a running step waited for the five-minute check, and a step enqueued its successor before it let the account go.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Migration `0010_add_index_lease` adds `vault.sources.index_lease_until`; an index step takes and releases it as a sync step does its own.
- The step looks for pending notes after the release, so work that arrived meanwhile is continued.
- A push or a change of picks leaves a request on the source when it is enqueued.
- The next sync step is enqueued after the lease is released.
