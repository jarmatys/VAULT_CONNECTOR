# Plan: review-74-findings

## Phase 1: bugs (#78, #77), test first

- #78: both branches of `recordSourceCheck` match the checked connection (`kind`, `connected_at`; GitHub also the
  repository id). Tests: a replaced source and a reconnected repository stay connected.
- #77: the openers answer a Result with `vault.source_unsupported`, `vault.source_credentials_unreadable` or
  `vault.source_location_refused`; `createSourceOpener` logs the reason and kind (never the user, host, bucket or
  keys); a failed run carries the code; the folder picker asks to reconnect. Tests for each.
- Done when: the new tests fail on the old code and pass; gates green.

## Phase 2: MCP (#79) and the minor items

- `openSharedNotes` gate for the three tools; folder name wrapped; tests for a folder that tries to speak.
- Dead exports dropped; shared `createFakeHostFetch`, `createLinkErrorReader`; link states in
  `link-state-store.ts` with one TTL and one consume; checked `expectKind` instead of casts.
- Tests: `cutNote`, `sync-socket.ts` (scripted socket), event-loop turns instead of the 60 ms sleep; the malformed
  frame logged without content. Docs: private endpoints and plain-text copies in `docs/self-hosting.md`.

## Phase 3: dependencies (#76) and headers (#75)

- `npm audit fix` plus the `css-what` and `terser` overrides: `npm audit` reports 0.
- After `@softure-ai/security` 0.2.15 is released: bump, put `buildSecurityHeaderRoute()` first in
  `next.config.ts` headers, a test on the header config and an e2e check on a panel page.

## Phase 4: second review pass until clean

## Progress

- [x] Phase 1
- [x] Phase 2
- [x] Phase 3 — security 0.2.15 (softure/ai #1737, 28c2e82); global header rule first in next.config.ts;
  `next.config.test.ts` (4 tests) and an e2e header check in `e2e/landing.spec.ts`; npm audit: 0
- [x] Phase 4 — second pass on 0b80189: typecheck 0, lint 0, unit suite green, `npm audit` 0, gitleaks on the full
  history clean in CI (one false positive found and settled), every CI job green (e2e on Node, Workers and compose,
  header check included); knip leaves only type-only constants, entry files and a type package; routes delegate to
  their packages; the new log lines carry only reason codes and sizes. One leftover export removed.

## Decisions (auto)

- The consent page's own header rule (`buildOAuthConsentHeaders`) is dropped: the global policy is stricter
  (`frame-ancestors 'none'`, `X-Frame-Options: DENY`) and a later rule would override its keys.
- The folder name keeps its own marker pair in the search header (the same treatment as a missing note's path),
  rather than leaving the header without the folder.
- Unused value exports lose `export`; exported types stay where they type an exported function's parameters.
