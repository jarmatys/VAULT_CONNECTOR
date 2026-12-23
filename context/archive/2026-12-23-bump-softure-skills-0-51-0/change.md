---
change_id: bump-softure-skills-0-51-0
title: "@softure-ai/skills is on 0.51.0"
status: archived
roadmap_item: null
issue: 107
branch: claude/lucid-galileo-mvih5d
created: 2026-12-23
updated: 2026-12-23
archived_at: 2026-12-23
---

## Intent

`@softure-ai/skills` moves from 0.50.1 to 0.51.0, as the owner ordered in cockpit issue #107.

## Context

In 0.51.0 `wt-roadmap.py released` dates a release in the project's `timezone`, the documentation and skills call the
installed CLI as `npx --no softure-skills`, `doctor` checks the shape of `migrations` in `workflow.json`, and the
printed workflows pin `actions/checkout` to a commit.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.
- #106 (the other SOFTURE packages) is a separate change with its own session; it does not touch this package.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.51.0; the installer output refreshed (`.claude/`, the
  managed block in `AGENTS.md`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.51.0;
  `actions/checkout` in `context-doctor` pinned to the commit of v4.4.0.
- `migrations` is `null` and no project document or script calls a bare `npx softure-skills`: nothing to change there.
- No owner step.
