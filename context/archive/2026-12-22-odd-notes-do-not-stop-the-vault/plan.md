# Plan: odd-notes-do-not-stop-the-vault

## Findings

- Refused writes reproduced: NUL in text, title or tag; a heading path over 2,000 characters; a folded text over 8,000; a path over 1,024 or with an empty segment.
- The table of contents already cut its values to their columns; the passages did not.

## Phases

### Phase 1: fit the values to their columns

- Tests first: each kind of odd note between two ordinary ones, an unstorable path, a step that keeps throwing.
- Done when they pass and the sync and index suites stay green.

## Progress

- [x] Phase 1: the five new tests fail without the change and pass with it; 64 sync, index and contents tests are green.

## Decisions (auto)

- No general "skip whatever the database refuses": an outage would then drop notes. The known causes are fitted at their source, and anything else now reaches the operator.
