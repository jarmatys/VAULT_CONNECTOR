---
change_id: bump-softure-skills-0-54-0
title: "@softure-ai/skills is on 0.54.0"
status: archived
roadmap_item: null
issue: 120
branch: claude/lucid-galileo-zh754e
created: 2026-12-28
updated: 2026-12-28
archived_at: 2026-12-28
---

## Intent

`@softure-ai/skills` moves from 0.53.0 to 0.54.0, as the owner ordered in cockpit issue #120.

## Context

This project runs `worktree.cloudState: "action"`. From 0.54.0 only the `roadmap-sync` workflow writes
`context/state.json`, on the main branch; the doctor fails a pull request that changes it (`state-written-on-branch`).

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.54.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.54.0.
- `context/state.json` is not part of the change.
- No owner step.
