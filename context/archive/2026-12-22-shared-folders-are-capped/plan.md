# Plan: shared-folders-are-capped

## Findings

- 500 picks cost about twice the time of one in the review's measurement on 100,000 passages.

## Phases

### Phase 1: a limit where picks are saved

- Test first: one folder over the limit, the same folders under a picked one, and exactly the limit.
- Done when it passes and the picks saved before stay as they are.

## Progress

- [x] Phase 1: 69 folder and spend tests green. The round's cheap minor findings ride along: payment settings reach a self-hosted stack, GitHub's short-term limit without headers is a wait, two missing search tests.

## Decisions (auto)

- Picks already stored over the limit keep working; the limit applies at the next save.
