---
change_id: bump-softure-skills-0-49-0
title: "@softure-ai/skills is on 0.49.0"
status: archived
roadmap_item: null
issue: 92
branch: claude/lucid-galileo-ymdfnx
created: 2026-12-20
updated: 2026-12-20
archived_at: 2026-12-20
---

## Intent

`@softure-ai/skills` moves from 0.48.0 to 0.49.0, as the owner ordered in cockpit issue #92. After the bump,
`npx softure-skills doctor --fix --write` settles any `carried` row written in an older form whose target is already
done or dropped, and refreshes `context/state.json`.

## Context

0.49.0 makes the doctor, `roadmap-sync` and `wt-roadmap.py done/released` recognise `carried` rows in older forms
(`carried (XX-1, done …)`, `moved to XX-1`, `-> XX-1`, a bare ID) and settle them with their target. The target is
looked up in the named roadmap, then the live roadmaps, then the archives. The doctor gains the error code
`carried-target-unknown`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-20: skills on 0.49.0, both workflow pins moved, doctor reports neither `carried-target-unknown`
  nor `carried-target-settled`.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.49.0; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.49.0.
- `npx softure-skills doctor --fix --write` applied 0 edits: no roadmap status row is `carried` in any form, so nothing
  was settled and `context/state.json` stayed current.
- No owner step.
