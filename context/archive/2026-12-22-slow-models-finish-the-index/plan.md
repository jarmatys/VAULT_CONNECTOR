# Plan: slow-models-finish-the-index

## Findings

- The index lease covers four calls of the longest note.

## Phases

### Phase 1: smaller calls, a locked account

- Tests first: a model that fails above 20 passages, a long note, a copy that broke off, a key taken back before its turn.
- Done when they pass and the index, sync, erase and limits suites stay green.

## Progress

- [x] Phase 1: the new tests fail without the change and pass with it; the four suites are green.

## Decisions (auto)

- A single passage a model refuses for ever still holds its account's index and shows as a failure in the panel; telling a refusal from an outage needs the package's error codes.
