---
change_id: skip-e2e-for-tooling-changes
title: "Changes that cannot affect the app skip the e2e suites"
status: archived
roadmap_item: CU-1
branch: claude/lucid-galileo-odwrmd
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent
A pull request that changes only agent tooling (`.claude/`, `AGENTS.md`, the `@softure-ai/skills` version with its lockfile entry and its pins in the workflows) or only unit tests skips `e2e.yml` and `self-host.yml`; every other pull request runs them as today.

## Context
Recorded from cockpit issue #133, started by cockpit issue #135. Evidence: `docs/ci-usage.md`, report of 2027-01-02.

The item block and its evidence are in `backlog-input.md`.

## Constraints
- Must not be lost: e2e before the merge of every change to the app, its dependencies, the Dockerfile or the e2e workflows; the full suites on the tag before every deploy (`release.yml`).
- Files owned while in flight: `.github/workflows/e2e.yml`, `.github/workflows/self-host.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`.
- No release, no deploy.

## Notes
- Measure again with `ci-usage` before starting and after merging; the saving is judged on those two reports.
- Baseline run of `ci-usage` (53267204898): 205 minutes from 2026-12-26 to 2027-01-02, with the pull request that added
  the roadmap counted in.
- Frame skipped: the measurement already names the cause.
- Archived 2027-01-02: pull requests that cannot affect the app skip the e2e suites.

## Roadmap handoff
- **Status:** done
- **Done:** a pull request that changes only documentation, agent tooling or unit tests skips `e2e.yml` and `self-host.yml`; everything else, and every release, runs them as before
