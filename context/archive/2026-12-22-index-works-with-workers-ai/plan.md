# Plan: index-works-with-workers-ai

## Findings

- The tests' fake models always report tokens; the new test uses the real Workers AI adapter with a fake binding.
- The shared model package documents 0 for a missing count and passes NaN; reported to the owner, since the command for this run forbids work in other repositories.

## Phases

### Phase 1: finite amounts, smaller calls

- Tests first: the Workers AI adapter through the index job, a long note with a model that needs small calls.
- Done when they pass and the index suite stays green.

## Progress

- [x] Phase 1: both tests fail without the change and pass with it.

## Decisions (auto)

- An estimate rather than 0: the ledger is what shows the operator each account's cost.
