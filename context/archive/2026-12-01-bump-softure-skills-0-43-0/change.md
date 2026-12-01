---
change_id: bump-softure-skills-0-43-0
title: "@softure-ai/skills is on 0.43.0"
status: archived
roadmap_item: null
issue: 71
branch: claude/lucid-galileo-en4bsr
created: 2026-12-01
updated: 2026-12-01
archived_at: 2026-12-01
---

## Intent

`@softure-ai/skills` moves from 0.42.1 to 0.43.0, as the owner ordered in cockpit issue #71.

## Context

0.43.0 is the newest published version. It changes the installed skills (archive, doctor, roadmap, worktree,
worktree-manager), adds a third language exception for owner entries to the managed block in `AGENTS.md`, and
raises the `context/state.json` schema to version 3.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-01: skills on 0.43.0, the CI pin moved, `context/state.json` regenerated on schema 3.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.43.0; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`, the managed block in `AGENTS.md`).
- The `context-doctor` job's pin in `.github/workflows/checks.yml` on 0.43.0.
- `context/state.json` regenerated on schema version 3.
- No owner step.
