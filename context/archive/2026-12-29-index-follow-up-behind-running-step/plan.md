# Plan: index-follow-up-behind-running-step

## Approach
Bump `@softure-ai/jobs` to `^0.1.28`; `enqueueVaultIndex` and `enqueueVaultSync` pass `whileRunning: "follow-up"`, so
an enqueue that meets a running step of the account queues one step behind it instead of joining it. Continuations
(no dedup key) are unchanged.

## Decisions (auto)
- D1 Fix the cause (a lost enqueue), not the test's timeout.
- D2 Both queues: the sync's enqueue after a push or a change of picks has the same window.
- D3 The package option, not a VC-local status read: the rule is generic (SOFTURE/AI change `jobs-enqueue-follow-up`).

## Phase 1
- Red first in `src/vault/index/index.test.ts`: with the account's index step running (claimed), a sync that copies a
  new note leaves a pending index step, and running it indexes every note. Same for the sync queue in
  `src/vault/sync/sync.test.ts`: a change of picks during a running sync step leaves a pending step.
- Bump the package (lockfile), pass the option, run the migrations export check.
- Done when: unit suite, typecheck, lint, language gate green; PR checks green including the compose e2e.

## Progress
- [x] Phase 1: `enqueueVaultIndex` and `enqueueVaultSync` pass `whileRunning: "follow-up"`; `@softure-ai/jobs` ^0.1.28
  (SOFTURE/AI#2150, 3166402, released 0.1.28). Both #125 tests red on jobs 0.1.22 (`expected [] to have a length of 1`,
  `expected ['running'] to deeply equal ['pending','running']`), green on 0.1.28. Unit suite 87 files, 873 tests green;
  typecheck and lint clean. Compose e2e runs on the pull request.
