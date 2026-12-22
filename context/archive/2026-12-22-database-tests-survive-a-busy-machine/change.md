---
change_id: database-tests-survive-a-busy-machine
title: "Database tests no longer fail at random on a busy machine"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The unit suite gives the same result on a busy machine as on an idle one.

## Context

Important finding of the review in issue #94: every database test migrates its own in-process Postgres in a hook, and on a machine that also builds or runs other suites the hook passed vitest's default 10 seconds. It happened in full runs next to other work during the review and was reproduced under load.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `vitest.config.mts` sets `hookTimeout` 60 s and `testTimeout` 30 s, with the reason.
