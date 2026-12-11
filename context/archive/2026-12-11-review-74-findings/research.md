# Research: review-74-findings

Every finding of #74 re-checked at `master` b022988 before planning.

| Finding | Confirmed at the head | Where |
| --- | --- | --- |
| #75 headers only on consent | yes: `next.config.ts` adds `buildOAuthConsentHeaders()` only | `next.config.ts` |
| #76 audit | yes: 17 advisories (1 critical, 3 high, 13 moderate) | `npm audit` |
| #77 unreadable credentials as "unconfigured" | yes: the openers answer `null` for both cases, nothing logged | `src/vault/sources/open-source.ts`, `load-folders.ts`, `sync-step.ts` |
| #78 check race | yes: the UPDATE matched `user_id` only | `src/vault/sources/store.ts` `recordSourceCheck` |
| #79 gate repeated, folder unwrapped | yes | `src/mcp/vault-tools.ts` |
| dead exports | 99 value exports unused outside their file (knip) | various |
| duplicates | three host-rewriting fetches, three link-error readers, two `LINK_STATE_TTL_MS`, two consumers | `src/auth/github-fetch.ts`, `src/vault/sources/*` |
| casts | four `as Stored*Source` after `replaceSource` | `store.ts` |
| tests | no `cutNote` or `sync-socket.ts` tests; `setTimeout(60)` negative check | `src/mcp`, `src/vault/sync/sync.test.ts` |

`css-what` is fixed only in 8.1.0, and `node-html-parser` 9.0.17 (latest) still asks for css-select 5 / css-what 6,
so the fix is a scoped `overrides` entry (`css-select > css-what ^8.1.0`), the same one SOFTURE/AI uses. `terser`
5.51.3 fixes GHSA-6jpm-p5cq-9q44; `@node-minify/terser` pins 5.46.0, so a `terser` override.
