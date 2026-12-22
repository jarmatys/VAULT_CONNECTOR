# Plan: review-94-minor-findings

## Findings

- The guarded fetch adopted on 2026-11-30 allows port 443 by default, against that review's own decision to keep other ports usable.

## Phases

### Phase 1: small fixes with tests where there is logic

- Tests for the port, the folder, the pinned actions, the backup version and the session checks.
- Done when the affected suites, typecheck and lint are green.

## Progress

- [x] Phase 1: 486 tests of the affected folders, typecheck and lint green.

## Decisions (auto)

- The rollback notes of three migrations keep their wrong version number: applied migrations are compared by checksum, so an edited comment would stop every existing instance's next migration.
