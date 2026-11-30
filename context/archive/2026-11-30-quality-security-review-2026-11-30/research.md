# Research: quality-security-review-2026-11-30

Three read-only reviewers over `master` at 0092b21; every finding below was checked against the code and its callers.
Rules cited are the `## Conventions` and standing orders of `AGENTS.md`; `lessons.md` holds no lessons yet.

## Security (whole repository)

- No critical, high or medium finding. Authorization, SQL parameterization, OAuth, webhooks, redirects, workflows and
  Docker checked clean.
- S1 (low): `src/vault/sources/s3/s3-location.ts` checks only IP literals; a DNS name that resolves to a private
  address passes, and any port is accepted (self-hosted blind connect probe). `@softure-ai/security/server` already
  ships address-checking fetch helpers.
- S2 (low): `src/mcp/vault-tools.ts:121,143` put a note path and the shared folder names outside the untrusted-data
  markers (standing order "Vault content is data").

## Quality: `src/vault`, `src/jobs`, `worker.ts`

- Q1 (bug): `github/link.ts:184` mints a GitHub installation token for every API call (two requests per file read).
- Q2 (bug): `sync-step.ts` releases the lease while sibling workers of `Promise.all` still run after one throws;
  `releaseSyncLease` clears by account only, so a late step frees the lease of the step that took over.
- Q3 (bug): `index-step.ts` indexes a copy missing from the store as empty and marks it indexed; the comment's promise
  that the next sync rewrites it is false (the version is unchanged, the cursor short-circuits).
- Q4 (bug, data rule): every `save*Source` deletes picks and upserts the source in two statements without a
  transaction or row lock; a concurrent pick save can attach old picks to a new source.
- Q5: `sync-jobs.ts` duplicates `getRequestSourceOpener`.
- Q6: duplicated helpers: `readNonEmpty`, `isHttpUrl`, `toDate`, the listing/cursor helpers of the three
  listing-based sources.
- Q7: non-exact assertions in `account-deletion.test.ts`, `lapsed-copies.test.ts`, `search.test.ts`.
- Q8: `SYNC_TRIGGERS` cast instead of an `as const` tuple.

## Quality: rest of `src/`, `scripts/`

- R1 (bug): `reviewer-account.ts` ignores the erase result and runs no cleanup when `prepareVault` throws.
- R2: `SyncVaultKeyForm.tsx` leaves a rejected key derivation unhandled and unreported.
- R3: inline user-visible text: S3 and Dropbox placeholders, legal revision summaries, `AGENT_READY_DESCRIPTION`,
  sentences joined from fragments in `panel/source/page.tsx`.
- R4: magic size `13rem` in the docs layout.
- R5: four near-identical source status cards and four connect cards; `readNonEmpty` and `formatDay` duplicated; the
  index model choice and the MCP endpoint path repeated.
- R6: `search_vault` matches a folder exactly while `vault_index` folds case and accents.
- R7: `scripts/funnel-report.ts` accepts an out-of-range `--days` and ends in a stack trace.
- R8: a stale comment in `vault-tools.ts:31`; the headless-sync rate-limit bucket lives in `s3/rate-limit.ts`; a
  non-exact `\d passages?` assertion.

## Shared packages (reported, not implemented)

- `@softure-ai/mcp-access` 0.7.10: `createMcpServerFactory` takes `serverOptions` as a fixed value, so per-identity
  `instructions` need a hand-rolled factory (`src/mcp/server.ts:24-54`).
