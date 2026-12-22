# Plan: app-refusals-spare-the-accounts

## Findings

- The shared HTTP adapter reports a refused batch size as an unavailable model.

## Phases

### Phase 1: refusals told apart

- Tests first: each kind of refusal through the real packages, and a server limited to 32 texts through the real adapter.
- Done when they pass and the sources and index suites stay green.

## Progress

- [x] Phase 1: the new tests fail without the change and pass with it.

## Decisions (auto)

- A refused app counts as an outage, so the third failed sync in a row alerts the operator.
