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
  triggers, S3 requests through a fetch that refuses a host with any non-public resolved address unless private
  endpoints are allowed.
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

- [x] Phase 1: 9bd3ce3, e15605a. New tests seen red without their fixes (token mints, worker/lease, missing copy,
  source swap atomicity, stale picks). Typecheck, lint, full suite green.
- [x] Phase 2: f54ebc3. Marker, reviewer cleanup and folding tests seen red against the old code.
- [x] Phase 3: faba816. Component and helper tests added; markup and text of the source page unchanged (e2e
  selectors checked).
- [x] Phase 4: round 2 found one bug (search folding under an exactly spelled pick) and four suggestions, fixed in
  10d0e18; round 3 found stale comments and two test gaps, fixed in the archive commit. Pre-push suite 710+ green.

## Decisions (auto)

- S3 endpoints keep any port (a public MinIO on 9000 stays usable): the resolved-address check plus the per-account
  connect limit (10 per 15 minutes) is the guard; probing another port of a public host is an accepted low risk.
- A public host is resolved once per adapter, not per request (a DNS lookup per file read would double a step's
  requests on Workers).
- The form's alert wiring has no DOM-level test: the repository has no DOM test environment; the derivation result
  and the alert markup are tested separately.
- `@softure-ai/security` 0.2.12 exports no guarded fetch that carries signed headers and returns a body, so
  `public-fetch.ts` builds on its `isPublicAddress`; reported to the owner with the `mcp-access` gap.

- All suggestions are implemented, not only bugs: #67 asks for the full set.
- The `@softure-ai/mcp-access` gap is reported to the owner only (#67: shared packages are the owner's call), which
  overrides the standing order to fix them directly for this run.
