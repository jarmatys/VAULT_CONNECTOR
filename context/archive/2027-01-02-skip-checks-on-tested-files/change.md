---
change_id: skip-checks-on-tested-files
title: "master does not repeat checks on files a pull request already passed"
status: archived
roadmap_item: CU-2
branch: claude/lucid-galileo-odwrmd
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent
On a push to `master` the typecheck, the linter and the unit tests are skipped when the same files (the same git tree, `context/` aside) passed them in a `checks` run; the secret scan and `context-doctor` always run.

## Context
Recorded from cockpit issue #133, started by cockpit issue #135. Evidence: `docs/ci-usage.md`, report of 2027-01-02.

The item block and its evidence are in `backlog-input.md`.

## Constraints
- Must not be lost: checks on every merge whose files differ from the tested ones; the secret scan and `context-doctor` on every push.
- Files owned while in flight: `.github/workflows/checks.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`.
- No release, no deploy.

## Notes
- Measure again with `ci-usage` before starting and after merging; the saving is judged on those two reports.
- Frame skipped: the measurement already names the cause.
- Archived 2027-01-02: `master` relies on the pull request's green checks when the files are the same.

## Roadmap handoff
- **Status:** done
- **Done:** on `master` the typecheck, the linter and the unit tests are skipped when the same files passed them in a green `checks` run; the secret scan and `context-doctor` run on every push
