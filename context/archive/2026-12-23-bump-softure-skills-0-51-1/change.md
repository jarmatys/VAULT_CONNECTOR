---
change_id: bump-softure-skills-0-51-1
title: "@softure-ai/skills is on 0.51.1"
status: archived
roadmap_item: null
issue: 110
branch: claude/lucid-galileo-hei8jv
created: 2026-12-23
updated: 2026-12-23
archived_at: 2026-12-23
---

## Intent

`@softure-ai/skills` moves from 0.51.0 to 0.51.1, as the owner ordered in cockpit issue #110.

## Context

The workflows printed by 0.51.0 pinned `actions/checkout` to v4.4.0, which runs on the deprecated Node.js 20. 0.51.1
pins v7.0.1 (Node.js 24), still by full commit SHA.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- The project stays paused; this change starts no roadmap item.
- Out of scope: the other workflows and the `checks` job still use `actions/checkout` v4; the issue names only
  `roadmap-sync.yml` and the `context-doctor` job.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.51.1; the installer re-run (only its version stamp changed).
- `actions/checkout` on v7.0.1 and the skills pin on 0.51.1 in `context-doctor` (`checks.yml`) and `roadmap-sync.yml`.
- No owner step.
