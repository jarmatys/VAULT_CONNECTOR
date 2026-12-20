---
change_id: bump-softure-skills-0-48-0
title: "@softure-ai/skills is on 0.48.0"
status: archived
roadmap_item: null
issue: 90
branch: claude/lucid-galileo-ovn6hl
created: 2026-12-20
updated: 2026-12-20
archived_at: 2026-12-20
---

## Intent

`@softure-ai/skills` moves from 0.47.0 to 0.48.0, as the owner ordered in cockpit issue #90. After the bump,
`npx softure-skills doctor --fix --write` settles any `carried` row whose target is already done and refreshes
`context/state.json`.

## Context

0.48.0 settles `carried (to <roadmap> <ID>, #N)` rows together with their target: a done target turns the row into
`done (in <roadmap> <ID>, #N)`, a dropped target into `dropped (target … dropped, #N)`. `wt-roadmap.py done`,
`released` and `roadmap-sync` do it. `context/state.json` no longer counts carried rows as open work. The doctor gains
the error code `carried-target-settled`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-20: skills on 0.48.0, both workflow pins moved, doctor reports no `carried-target-settled`.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.48.0; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.48.0.
- `npx softure-skills doctor --fix --write` applied 0 edits: no roadmap holds a `carried` row, so nothing was settled,
  `context/state.json` stayed current and no queued roadmap became `queued-roadmap-done`.
- No owner step.
