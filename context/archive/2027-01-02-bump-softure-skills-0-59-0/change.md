---
change_id: bump-softure-skills-0-59-0
title: "@softure-ai/skills is on 0.59.0 and reports the CI minutes"
status: archived
roadmap_item: null
issue: 139
branch: claude/lucid-galileo-y6vmu6
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent

`@softure-ai/skills` moves from 0.58.0 to 0.59.0 and its weekly CI usage report replaces this repository's own, as the
owner ordered in cockpit issue #139.

## Context

0.59.0 brings `ci-usage` (a weekly report with a monthly limit) and `ci-estimate` (a CI estimate for queued roadmaps).
`ci-usage.yml` already existed here with its own weekly limit (#133), where the owner asked to use the package's
mechanism as soon as there is one.

## Notes

- Research and frame skipped: a dependency bump ordered by the owner; the findings are in plan.md.
- No release, no deploy. This change starts no roadmap item.

## Done

- `package.json` and the lockfile on `@softure-ai/skills` 0.59.0; the installer re-run (skills and the managed block).
- `context-doctor` (`checks.yml`) and `roadmap-sync.yml` run 0.59.0.
- `ci-usage.yml` is the workflow the installer prints; the own limit job, `scripts/ci-usage-limit.ts` and its test are gone.
- `ciUsage.monthMinutes` is 900 (the 200 minutes a week of #141); `docs/ci-usage.md` describes the new report.
- No roadmap is queued besides the later one, so `ci-estimate --write` had nothing to estimate.
- No owner step.
