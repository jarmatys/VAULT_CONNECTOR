---
change_id: bump-softure-skills-0-50-0
title: "@softure-ai/skills is on 0.50.0"
status: archived
roadmap_item: null
issue: 102
branch: claude/lucid-galileo-ospxtx
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

`@softure-ai/skills` moves from 0.49.0 to 0.50.0, as the owner ordered in cockpit issue #102, with
`context/state.json` regenerated for the new schema and any duplicated owner steps merged by the doctor.

## Context

0.50.0 merges owner steps with the same action into one entry (`owner-step-duplicate`), adds the
`owner step (after release)` form, reports rows waiting for a release as `release_pending` (state schema 5), reads a
wrapped start condition of a queued roadmap whole, and lets `autonomy.reports.every: 0` turn the reports off.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.50.0; the installer output refreshed (`.claude/`, the
  managed block of `AGENTS.md`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.50.0.
- `context/state.json` regenerated: `schema_version` 5, `release_pending` null.
- `npx softure-skills doctor --fix --write` applied 0 edits: there were no duplicated owner steps.
- No owner step.
