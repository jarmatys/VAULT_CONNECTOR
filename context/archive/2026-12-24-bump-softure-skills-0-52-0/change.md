---
change_id: bump-softure-skills-0-52-0
title: "@softure-ai/skills is on 0.52.0"
status: archived
roadmap_item: null
issue: 113
branch: claude/lucid-galileo-2oarxv
created: 2026-12-24
updated: 2026-12-24
archived_at: 2026-12-24
---

## Intent

`@softure-ai/skills` moves from 0.51.1 to 0.52.0, as the owner ordered in cockpit issue #113.

## Context

The doctor of 0.52.0 fails on an archived roadmap item without its `## Roadmap handoff` (`archive-handoff-missing`), and
the workflows it prints pass `--ignore-scripts` to `npx` instead of setting `npm_config_ignore_scripts`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.52.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.52.0 with `--ignore-scripts`; their `env:` lines are gone.
- No owner step.
