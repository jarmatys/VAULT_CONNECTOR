# Plan: deletion-during-a-sync-leaves-no-copy

## Findings

- The earlier plan review said a deleted account has no sync left; the step in flight is that sync, and the erase delay exists for it.

## Phases

### Phase 1: the run's items decide

- Test first: a source whose read deletes the account, then the erase job after its delay.
- Done when the store holds nothing of the account and the purge test stays green.

## Progress

- [x] Phase 1: the new test fails on the earlier code and passes now; 269 erase, limits, sync and MCP tests green. The same commit carries the round's cheap minor points: more marker look-alikes, the registration switch on the in-app self-hosting page, two stale comments.

## Decisions (auto)

- Two statements in one transaction: the first waits for a deletion in flight, the second then sees that its items are gone.
