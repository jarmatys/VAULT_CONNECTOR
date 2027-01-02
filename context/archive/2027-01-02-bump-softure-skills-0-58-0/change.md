---
change_id: bump-softure-skills-0-58-0
title: "@softure-ai/skills is on 0.58.0"
status: archived
roadmap_item: null
issue: 131
branch: claude/lucid-galileo-m0ke8c
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent

`@softure-ai/skills` moves from 0.57.0 to 0.58.0, as the owner ordered in cockpit issue #131.

## Context

From 0.58.0 a bare `done_code` in a `## Roadmap handoff` means `done_code (waiting: release)`, any other unknown status is
refused, and a queued roadmap with no row and no open owner entry is removed by `doctor --fix --write`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.58.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.58.0.
- `doctor --fix --write` made 0 edits and left 0 failures: the later roadmap holds 18 open rows, so it stays.
- No row was wrongly `done`: no archived handoff carries a status and all 23 finished rows already say `done_code`.
- `context/state.json` is not part of the change.
- No owner step.
