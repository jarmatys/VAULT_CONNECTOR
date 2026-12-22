# Plan: picks-saved-mid-sync-are-followed

## Findings

- The request was cleared after the listing, which wiped one saved during it; the job queue merges the save's own job into the running one.
- The cursor read with the lease could also be older than the picks.

## Phases

### Phase 1: take the request first

- Tests first: picks saved during the listing (added, unpicked), during the cursor check, and during a run of several steps.
- Done when they pass and the sync suite stays green.

## Progress

- [x] Phase 1: the four new tests fail without the change and pass with it; the sync suite is green.

## Decisions (auto)

- A request taken by a step that then fails is not put back: a change of picks also clears the synced cursor, so every later check still compares the whole vault.
