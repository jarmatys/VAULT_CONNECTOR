---
change_id: bump-softure-skills-0-55-0
title: "@softure-ai/skills is on 0.55.0"
status: archived
roadmap_item: null
issue: 122
branch: claude/lucid-galileo-kn8wgm
created: 2026-12-28
updated: 2026-12-28
archived_at: 2026-12-28
---

## Intent

`@softure-ai/skills` moves from 0.54.0 to 0.55.0, as the owner ordered in cockpit issue #122.

## Context

This project runs `worktree.cloudState: "action"`. From 0.55.0 a pull-request run of the doctor compares the merge
commit with its first parent and fails when it cannot read it, so the `context-doctor` checkout needs depth 2
(`ci-doctor-checkout-depth`).

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- The 0.54.0 steps the issue mentions were done in `bump-softure-skills-0-54-0` (#120).
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.55.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.55.0; the `context-doctor` checkout has `fetch-depth: 2`.
- `context/state.json` is not part of the change.
- No owner step.
