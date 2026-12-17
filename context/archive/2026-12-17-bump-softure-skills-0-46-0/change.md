---
change_id: bump-softure-skills-0-46-0
title: "@softure-ai/skills is on 0.46.0"
status: archived
roadmap_item: null
issue: 83
branch: claude/lucid-galileo-q1wxys
created: 2026-12-17
updated: 2026-12-17
archived_at: 2026-12-17
---

## Intent

`@softure-ai/skills` moves from 0.45.2 to 0.46.0, as the owner ordered in cockpit issue #83, and `worktree.syncPush`
stays on its default `"token"`: the master branch here has no ruleset that requires checks.

## Context

0.46.0 adds `worktree.syncPush` (`"token"` by default, `"deploy-key"` for a main branch whose ruleset requires status
checks) and the doctor code `roadmap-sync-push`, which fails only on an unknown value or on `"deploy-key"` without the
secret `ROADMAP_SYNC_DEPLOY_KEY` in the sync workflow.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-17: skills on 0.46.0, both workflow pins moved, `worktree.syncPush` on the default `"token"`.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.46.0; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`).
- The pins in `.github/workflows/checks.yml` (`context-doctor`) and `.github/workflows/roadmap-sync.yml` on 0.46.0.
- `worktree.syncPush` left on its default `"token"`: master has no ruleset that requires checks.
- No owner step.
