# Plan: search-embeds-outside-the-transaction

## Findings

- The account's other searches queued on the same row, each with a connection of its own.

## Phases

### Phase 1: embed first, count and rank after

- Test first: a query beside the model call on the one-connection test database.
- Done when it is answered at once and the allowance tests stay green.

## Progress

- [x] Phase 1: the test fails on the earlier code (the connection is held) and passes now; the MCP and search suites are green.

## Decisions (auto)

- A search refused between the check and the count has already paid for its vector: at most the account's parallel searches at the very end of a month's allowance, bounded by the request limit.
- The model's tokens are recorded even when the search then fails, since they were spent.
