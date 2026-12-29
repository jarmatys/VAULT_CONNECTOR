---
change_id: bump-softure-skills-0-57-0
title: "@softure-ai/skills is on 0.57.0"
status: archived
roadmap_item: null
issue: 128
branch: claude/lucid-galileo-s9jbiv
created: 2026-12-29
updated: 2026-12-29
archived_at: 2026-12-29
---

## Intent

`@softure-ai/skills` moves from 0.56.0 to 0.57.0, as the owner ordered in cockpit issue #128.

## Context

From 0.57.0 an owner entry carried to a queued roadmap is settled at its origin: the outcome goes on the archived line
and the entry leaves the queued roadmap. The doctor reports one left behind as `queued-roadmap-settled-entry`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.57.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.57.0.
- `doctor --fix --write` made 0 edits and left 0 failures: the later roadmap holds no ticked owner entry. No baseline.
- `context/state.json` is not part of the change.
- No owner step.
