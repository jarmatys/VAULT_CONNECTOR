# Research: index-follow-up-behind-running-step

- `enqueueVaultIndex` (`src/vault/index/index-jobs.ts`) enqueues `vault.index` with `dedupKey: vault.index:<account>`;
  `enqueueVaultSync` (`src/vault/sync/sync-jobs.ts`) the same with `vault.sync:<account>`. In `@softure-ai/jobs` a
  pending or running job holds its key, so an enqueue while the step runs is a duplicate.
- `runIndexStep` (`index-step.ts`) looks for pending notes once more after releasing the account's lease and enqueues
  its continuation then; notes committed after that look and before the job's completion are left to
  `vault.index-check` (five minutes). That is the 90 s timeout of the onboarding test.
- The sync side has the same window: a change of picks or a push during a running step is covered inside the step by
  the source's request flag, but an enqueue after the step's last check joins the running job too.
- `@softure-ai/jobs` 0.1.28 adds `whileRunning: "follow-up"` (SOFTURE/AI, change `jobs-enqueue-follow-up`). VC is on
  0.1.22; 0.1.23 to 0.1.27 add `enqueueJobs`, derived results (migration 0013), rate keys and a panel guard, nothing VC
  must change for.
- Tests: `src/vault/index/index.test.ts` runs sync and index through `runDueJobs`; `claimJobs` puts a job in `running`.
- Storage readiness (`storage-init` in `docker-compose.yml`): not the cause in this run; left as it is.
