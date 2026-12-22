# Plan: search-by-meaning-on-workers

## Findings

- The worker entry and the Next server are bundled apart, so a variable of a module is not shared between them.

## Phases

### Phase 1: one registry for both bundles

- Test first: a second copy of the module sees the binding registered through the first.
- Done when it passes.

## Progress

- [x] Phase 1: the test fails with the module variable and passes with the shared registry.

## Decisions (auto)

- No e2e with the real binding: a local `wrangler dev` would call the paid remote model. The measuring run after the first release covers it.
