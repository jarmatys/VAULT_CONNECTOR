# Plan: logs-name-errors-not-values

## Findings

- The setting lives on `globalThis`, so one call in the file every process loads covers the application, the Worker, the job worker and the scripts.

## Phases

### Phase 1: labels for every logger

- Tests first: a vault job and a request that fail on a query holding a note's text.
- Done when the logs name the SQLSTATE and not the text.

## Progress

- [x] Phase 1: both tests fail without the setting and pass with it.

## Decisions (auto)

- Labels everywhere, not only for database errors: other messages can quote content too. Finding a fault now relies on the kind, the code and the frames.
