---
change_id: skip-e2e-for-tooling-changes
title: "Changes that cannot affect the app skip the e2e suites"
status: backlog
roadmap_item: CU-1
branch: null
created: 2027-01-02
updated: 2027-01-02
archived_at: null
---

## Intent
A pull request that changes only agent tooling (`.claude/`, `AGENTS.md`, the `@softure-ai/skills` version with its lockfile entry and its pins in the workflows) or only unit tests skips `e2e.yml` and `self-host.yml`; every other pull request runs them as today.

## Context
Recorded from cockpit issue #133. Evidence: `docs/ci-usage.md`, report of 2027-01-02.

Item block of CU-1: Changes that cannot affect the app skip the e2e suites

- **Change ID:** `skip-e2e-for-tooling-changes`
- **Status:** proposed
- **Outcome:** a pull request that changes only agent tooling (`.claude/`, `AGENTS.md`, the `@softure-ai/skills` version with its lockfile entry and its pins in the workflows) or only unit tests skips `e2e.yml` and `self-host.yml`; every other pull request runs them as today
- **Why:** seven of the eight pull requests merged between 2026-12-26 and 2027-01-02 were such changes and used 81 minutes of e2e
- **Estimated saving:** about 65 minutes a week (81 minutes of skipped jobs, less 8 to 16 minutes for the job that decides)
- **Must not be lost:** e2e before the merge of every change to the app, its dependencies, the Dockerfile or the e2e workflows; the full suites on the tag before every deploy (`release.yml`)
- **Prerequisites:** —
- **Touches (estimate):** `.github/workflows/e2e.yml`, `.github/workflows/self-host.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`
- **Unknowns:** one deciding job in each workflow or one workflow for both (the second costs half as much); non-blocking, settled in the plan
- **Risk:** medium: a rule that is too wide lets an app change through untested. The list names what may skip and everything unknown runs; a lockfile change skips only when the one changed package is `@softure-ai/skills`; the jobs skip by a job-level `if`, so a required check still reports
- **Baseline:** the path filter skips only `context/**`, `docs/**` and `*.md` at the root
- **PRD refs:** — (delivery tooling, no product requirement)
- **Input:** `context/backlog/roadmap-ci-usage/skip-e2e-for-tooling-changes/change.md`

## Constraints
- Must not be lost: e2e before the merge of every change to the app, its dependencies, the Dockerfile or the e2e workflows; the full suites on the tag before every deploy (`release.yml`).
- Files owned while in flight: `.github/workflows/e2e.yml`, `.github/workflows/self-host.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`.
- No release, no deploy.

## Notes
- Measure again with `ci-usage` before starting and after merging; the saving is judged on those two reports.
