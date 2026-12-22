---
change_id: bump-softure-skills-0-50-1
title: "@softure-ai/skills is on 0.50.1"
status: archived
roadmap_item: null
issue: 104
branch: claude/lucid-galileo-npqqv4
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

`@softure-ai/skills` moves from 0.50.0 to 0.50.1, as the owner ordered in cockpit issue #104.

## Context

In 0.50.1 `wt-main-ci.py` also counts `workflow_dispatch` runs, so a roadmap-sync commit gets a verdict instead of
`none`, and a `green` verdict names the runs cancelled next to it. The steps of 0.50.0 (state schema 5, the doctor's
fix) were done in the change `bump-softure-skills-0-50-0`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.50.1; the installer output refreshed (`wt-main-ci.py`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.50.1.
- The 0.50.0 steps run again: `context/state.json` unchanged, `doctor --fix --write` applied 0 edits.
- No owner step.
