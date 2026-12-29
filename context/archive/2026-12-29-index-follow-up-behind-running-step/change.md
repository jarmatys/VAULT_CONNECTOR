---
change_id: index-follow-up-behind-running-step
title: "A sync that finishes while an index step runs queues the next index step (issue #125)"
status: archived
roadmap_item: null
issue: 125
branch: claude/project-thread-qtsm2g
created: 2026-12-29
updated: 2026-12-29
archived_at: 2026-12-29
---

## Intent
Notes a sync step copies while the account's index step is running are indexed right after it, not by the five-minute
check. The compose e2e onboarding test (`e2e/onboarding.spec.ts:44`) then sees the index step finish within its 90 s,
every time. Closes #125.

## Context
- Failed run: https://github.com/jarmatys/VAULT_CONNECTOR/actions/runs/52320360278 (attempt 1); attempt 2 passed.
- Every vault job of that run succeeded; the store answered (volumes created at 15:00:05). The index steps 26 and the
  sync continuation 25 overlapped (144 ms and 174 ms), and the job ids show `ON CONFLICT` gaps (24, 27, 29, 34): the
  continuation's `vault.index` enqueue met the running step 26, which holds the dedup key `vault.index:<account>`,
  and was answered as a duplicate after step 26 had already looked for pending notes. Nothing else enqueued an index
  step until `vault.index-check` (every five minutes), past the test's 90 s.
- The issue's guess (SeaweedFS not ready) is refuted by the same log: the `topo failed to pick` line at 15:00:33 came
  after the notes had been written, and no sync or index job failed or retried.

## Constraints
- Fixed with `@softure-ai/jobs` 0.1.28 (`whileRunning: "follow-up"`), released from SOFTURE/AI first.
- No schema change in VC; the jobs package brings its own migrations (0013, derived results), applied by `migrate`.
- No release, no deploy (standing orders).

## Notes
- `frame` skipped: the cause is measured from the run's log; the fix follows the package's schedule rule.
