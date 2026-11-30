# Plan: quality-security-review-2026-11-30

Three phases on disjoint files, each test-first for bugs (a test that fails without the fix), then a second review
pass over the diff until it finds nothing new.

## Phase 1: vault and jobs (Q1-Q8, S1, R8 rate-limit module)

- Q1: cache the installation token per GitHub adapter, dropped on failure; test counts one mint per adapter.
- Q2: workers settle before the lease goes (first error rethrown after all stop); release only the lease this step
  took (`AND sync_lease_until = until`); tests for a throwing store write and for a stale release.
- Q3: a missing copy is not indexed: its note row goes and a full re-sync is requested; test with a deleted object.
- Q4: each `save*Source` runs in one transaction that locks the source row first; one shared upsert helper.
- Q5-Q8, S1: shared opener, shared helpers (`src/lib/env-values.ts` for env readers), exact assertions, `as const`
  triggers, S3 requests through the guarded fetch of `@softure-ai/security` with port 443 unless private endpoints
  are allowed.
- Done when: the new tests fail without the fixes and pass with them; typecheck, lint, full tests green.

## Phase 2: MCP, reviewer, scripts, settings (S2, R1, R6, R7, R8, R5 helpers)

- Wrap the path and folder list in the untrusted markers; reviewer cleanup on error and throw with a checked erase;
  folder folding in `search_vault`; `--days` range check; comment fix; shared `readNonEmpty` and `formatDay`; exact
  passage count.
- Done when: new tests cover each behaviour; gates green.

## Phase 3: panel, site and messages (R2-R5)

- Key-derivation error shown with `role="alert"`; inline copy moved to the message dictionaries with one template per
  sentence; token instead of `13rem`; one status card and one connect card; shared model choice and MCP endpoint path.
- Done when: component and page tests updated; gates green.

## Phase 4: second review pass

- Re-run the reviewers on the diff; fix what they find; repeat until clean.

## Progress

- [ ] Phase 1
- [ ] Phase 2
- [ ] Phase 3
- [ ] Phase 4

## Decisions (auto)

- All suggestions are implemented, not only bugs: #67 asks for the full set.
- The `@softure-ai/mcp-access` gap is reported to the owner only (#67: shared packages are the owner's call), which
  overrides the standing order to fix them directly for this run.
