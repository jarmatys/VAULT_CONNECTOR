# Plan: copies-made-after-a-purge-stay

## Findings

- `vault.object_erasures` holds keys only, with no link to an account, so the check belongs to the key.

## Phases

### Phase 1: the queue row decides

- Test first: purge, pay, sync, then run the erase job after its delay.
- Done when the three objects are still there and the deletion tests stay green.

## Progress

- [x] Phase 1: the new test fails without the change (0 of 3 objects left) and passes with it; the 23 erase and limits tests are green.

## Decisions (auto)

- The erase job holds one row lock while it deletes one object; a sync of the same key waits for it instead of losing the copy.
