# Plan: hostile-notes-and-listings-stay-small

## Findings

- Texts are now cut between characters, never inside one.

## Phases

### Phase 1: bounds where the data enters

- Tests first for each crafted input, with a bound far from both the fixed and the earlier time.
- Done when they pass and the suites of the folders, sources, sync and index stay green.

## Progress

- [x] Phase 1: the new tests fail without the change and pass with it; 156 tests of the affected folders green.

## Decisions (auto)

- Folders below level 32 are shared through the one above them; a person's vault does not reach it.
