# Plan: note-parsing-takes-one-pass

## Findings

- The two heading patterns were copies of each other.

## Phases

### Phase 1: one shared heading reader

- Tests first: headings in every form, and notes with very long runs of spaces and signs.
- Done when they pass and the contents and passage tests stay green.

## Progress

- [x] Phase 1: 52 tests of the contents table, passages, settings, listing and markers green; the long inputs take milliseconds.

## Decisions (auto)

- A heading made only of number signs is plain text now; it named nothing.
