---
change_id: bump-softure-skills-0-53-0
title: "@softure-ai/skills is on 0.53.0"
status: archived
roadmap_item: null
issue: 118
branch: claude/lucid-galileo-z9ffgk
created: 2026-12-28
updated: 2026-12-28
archived_at: 2026-12-28
---

## Intent

`@softure-ai/skills` moves from 0.52.0 to 0.53.0, as the owner ordered in cockpit issue #118.

## Context

0.53.0 adds a Performance block to the managed rules, asks the plan, research, review and roadmap skills for numeric
budgets, and strips HTML comments from the owner texts in `context/state.json`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.53.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.53.0.
- No owner step.
