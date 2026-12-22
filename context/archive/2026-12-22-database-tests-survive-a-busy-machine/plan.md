# Plan: database-tests-survive-a-busy-machine

## Findings

- 17 database test files next to eight busy loops on four cores: 5 files failed, each first error `Hook timed out in 10000ms`; the other failures followed from it.
- No assertion depends on these limits: they only end a hang.

## Phases

### Phase 1: limits that only end a hang

- Reproduce the failure under CPU load, raise the two limits, run the same load again.
- Done when the same files pass under the same load.

## Progress

- [x] Phase 1: under the same load the 17 files went from 7 failed tests to 104 of 104 passed.

## Decisions (auto)

- No retries and no smaller worker pool: a retry hides the cause, and fewer workers slow every run.
