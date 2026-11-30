---
change_id: quality-security-review-2026-11-30
title: "Weekly code quality and security review: findings fixed"
status: plan_reviewed
roadmap_item: null
issue: 67
branch: claude/lucid-galileo-8pwfzw
created: 2026-11-30
updated: 2026-11-30
---

## Intent

Run the code quality and security review over the repository, fix every verified finding that is rooted in this
repository, and re-run the review until it finds nothing new, as cockpit issue #67 asks. Findings rooted in a shared
`@softure-ai/*` package are reported to the owner, not implemented (the owner decides when they land).

## Context

- Three read-only reviewers over the whole `src/` tree, `worker.ts`, `scripts/`, the workflows and the Docker files:
  security; quality of `src/vault` and `src/jobs`; quality of the rest. Each finding was checked against the code
  before it was accepted (research.md).
- The gates on `master` (0092b21) were green before the change: typecheck, lint, 651 tests, `npm audit` clean.

## Constraints

- No release, no deploy (`release.owner: true`).
- No change to any `@softure-ai/*` package; their gaps go to the owner as issue texts.
- Every fixed bug starts with a test that fails without the fix.

## Notes

- Frame skipped: the request is a review with its outcome stated in #67; the findings themselves are the research.
