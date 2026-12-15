---
change_id: roadmap-sync-action
title: "The roadmap state is written on master by the roadmap-sync workflow"
status: archived
roadmap_item: null
issue: 81
branch: claude/lucid-galileo-zwsq8k
created: 2026-12-15
updated: 2026-12-15
archived_at: 2026-12-15
---

## Intent

Parallel item pull requests stop conflicting on `context/foundation/roadmap.md` and `context/state.json`: the
owner ordered in cockpit issue #81 that the roadmap state is written on master by a workflow after every merge
(`worktree.cloudState: "action"`), as `@softure-ai/skills` 0.45 provides.

## Context

- `@softure-ai/skills` 0.45.2 is the newest version (the repository is on 0.43.0). It adds the `roadmap-sync`
  command, the `action` value of `worktree.cloudState`, the doctor's `roadmap-sync-missing` check and the
  installer's printed workflow.
- Master has no branch protection and no ruleset, so the workflow's `GITHUB_TOKEN` (with `contents: write`) can
  push the sync commit; no owner step is needed for it.
- The context-doctor job lives in `checks.yml` (which has `workflow_dispatch`); the printed workflow starts that file.

## Constraints

- No release and no deploy: a CI and configuration change only.
- The other `@softure-ai/*` packages are not bumped: nothing in this change needs them.

## Notes

- Research and frame skipped: a configuration change ordered by the owner with the steps named in the issue; the
  findings are in plan.md.
- Archived 2026-12-15: skills on 0.45.2, `cloudState: "action"`, the `roadmap-sync` workflow added.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.45.2; the installer output refreshed (`.claude/skills/`,
  `.claude/softure-skills.json`, the managed block in `AGENTS.md`).
- `context/workflow.json` → `worktree.cloudState: "action"`.
- `.github/workflows/roadmap-sync.yml`, the workflow the installer prints; the `context-doctor` pin in
  `.github/workflows/checks.yml` on 0.45.2; a guard test in `scripts/deploy/release-workflows.test.ts`.
- No owner step.
