# Plan: look-alike-markers-are-defused

## Findings

- Every answer goes through `wrapUntrusted`, so one function covers all tools.
- The same gap belongs to the shared package; it is reported to the owner, since the command for this run forbids work in other repositories.

## Phases

### Phase 1: a tolerant pattern in the application

- Tests first: eleven look-alikes, ordinary brackets, and a long run of brackets and spaces.
- Done when they pass and the MCP endpoint tests stay green.

## Progress

- [x] Phase 1: the look-alike tests fail without the change and pass with it; the MCP suite is green.

## Decisions (auto)

- The bracket is replaced, not joined with an invisible character: the result should differ to a model too.
- A random id in each marker was not taken: the server's instructions name fixed markers, and changing the format is a product change.
