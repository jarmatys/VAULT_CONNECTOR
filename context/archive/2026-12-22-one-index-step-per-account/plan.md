# Plan: one-index-step-per-account

## Findings

- The dedup key covers a job only until it finishes; the chain's continuations carry none.

## Phases

### Phase 1: an index lease, and requests that survive a merge

- Tests first: a second index step in the middle of a chain, a push during the listing, the lease at the time of the continuation.
- Done when they pass and the index, sync, limits and reviewer suites stay green.

## Progress

- [x] Phase 1: the three tests fail without the change (16 texts embedded instead of 12) and pass with it; index, sync, limits and reviewer suites green. The search fixtures index an account without a source, which the lease turned into an endless loop in the test harness; they connect one now, and a busy account ends the harness with an error.

## Decisions (auto)

- A column rather than an advisory lock: a session lock does not hold through Hyperdrive's pool, and a transaction lock would keep a transaction open during the model call.
