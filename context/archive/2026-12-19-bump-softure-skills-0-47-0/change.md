---
change_id: bump-softure-skills-0-47-0
title: "@softure-ai/skills is on 0.47.0"
status: archived
roadmap_item: null
issue: 88
branch: claude/lucid-galileo-e2qvcy
created: 2026-12-19
updated: 2026-12-19
archived_at: 2026-12-19
---

## Intent

`@softure-ai/skills` moves from 0.46.0 to 0.47.0, as the owner ordered in cockpit issue #88. If the doctor reports the
new `change-id-reused` error after the bump, the open change gets a unique id.

## Context

0.47.0 makes `roadmap-sync` settle a roadmap row only when the archived `change.md` carries `roadmap_item` equal to the
row's ID, has a `## Roadmap handoff` section, and no open folder in `changes/` or `backlog/` uses the same id. The
doctor gains the error code `change-id-reused`.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-19: skills on 0.47.0, both workflow pins moved, doctor reports no `change-id-reused`.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.47.0; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.47.0.
- `npx softure-skills doctor` reports no `change-id-reused`: `context/changes/` holds no open change, so no id was
  renamed.
- No owner step.
