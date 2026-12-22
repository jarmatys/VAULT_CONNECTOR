# Plan: github-limits-and-renames-keep-the-source

## Findings

- `requestBytes` of the shared core package returns no headers; the adapter reads them from the response beside it.

## Phases

### Phase 1: headers for every call, the id after a redirect

- Tests first: the table of refusals for reads too, the short-term limit, the wait until the reset, a rename.
- Done when they pass and the source contract tests stay green.

## Progress

- [x] Phase 1: the new cases fail without the change and pass with it.

## Decisions (auto)

- The stored name changes when the source screen is opened, as before; the sync only stops depending on it.
