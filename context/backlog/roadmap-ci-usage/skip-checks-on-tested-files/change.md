---
change_id: skip-checks-on-tested-files
title: "master does not repeat checks on files a pull request already passed"
status: backlog
roadmap_item: CU-2
branch: null
created: 2027-01-02
updated: 2027-01-02
archived_at: null
---

## Intent
On a push to `master` the typecheck, the linter and the unit tests are skipped when the same files (the same git tree, `context/` aside) passed them in a `checks` run; the secret scan and `context-doctor` always run.

## Context
Recorded from cockpit issue #133. Evidence: `docs/ci-usage.md`, report of 2027-01-02.

Item block of CU-2: master does not repeat checks on files a pull request already passed

- **Change ID:** `skip-checks-on-tested-files`
- **Status:** proposed
- **Outcome:** on a push to `master` the typecheck, the linter and the unit tests are skipped when the same files (the same git tree, `context/` aside) passed them in a `checks` run; the secret scan and `context-doctor` always run
- **Why:** for seven of the eight merges of that week the merged tree was identical to the tested one, and the push repeated 28 minutes of checks
- **Estimated saving:** about 20 minutes a week (28 minutes, less one minute for each of the 8 pushes, whose job still starts)
- **Must not be lost:** checks on every merge whose files differ from the tested ones; the secret scan and `context-doctor` on every push
- **Prerequisites:** —
- **Touches (estimate):** `.github/workflows/checks.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`
- **Unknowns:** how the tested tree is found (the head commit of the merged pull request, or a cache key made of the tree); non-blocking, settled in the plan
- **Risk:** medium: a wrong match would leave `master` unchecked. Only an identical tree with a green run counts; a missing or unclear answer runs everything; the job keeps its name and reports success or failure on every push, which the agents and a later branch rule read
- **Baseline:** `checks.yml` runs in full on every pull request and every push to `master`
- **PRD refs:** — (delivery tooling, no product requirement)
- **Input:** `context/backlog/roadmap-ci-usage/skip-checks-on-tested-files/change.md`

## Constraints
- Must not be lost: checks on every merge whose files differ from the tested ones; the secret scan and `context-doctor` on every push.
- Files owned while in flight: `.github/workflows/checks.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`.
- No release, no deploy.

## Notes
- Measure again with `ci-usage` before starting and after merging; the saving is judged on those two reports.
