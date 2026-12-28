---
change_id: bump-softure-skills-0-56-0
title: "@softure-ai/skills is on 0.56.0"
status: archived
roadmap_item: null
issue: 126
branch: claude/lucid-galileo-f6e631
created: 2026-12-28
updated: 2026-12-28
archived_at: 2026-12-28
---

## Intent

`@softure-ai/skills` moves from 0.55.0 to 0.56.0, as the owner ordered in cockpit issue #126.

## Context

From 0.56.0 `context/changes/` holds only the active roadmap's work in progress. The doctor reports
`change-outside-active-roadmap` and `change-not-archived`; the changes of a queued roadmap live in its backlog folder.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.56.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.56.0.
- The new doctor codes report nothing: `context/changes/` holds only its README, and the later roadmap's changes are
  already in `context/backlog/roadmap-later/`. Nothing moved, no baseline.
- `context/state.json` is not part of the change.
- No owner step.
