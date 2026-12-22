---
change_id: hosted-admin-granted-by-script
title: "The hosted version's first admin is granted by a script, not by a listed address"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The hosted version no longer takes a list of admin addresses; the operator grants the role to an existing account with a script.

## Context

Important finding of the review in issue #94. Addresses are not verified at registration, so a listed address gives the admin role to whoever registers it first, and the first deploy required the list before any account could exist. Nothing is deployed yet.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `ADMIN_EMAILS` left `wrangler.jsonc`, `release.yml`, the dry run and `docs/deployment.md`.
- `npm run grant-role` (`scripts/grant-role.ts`) grants the role to an account that exists; a dry run by default.
- Self-hosted instances keep `ADMIN_EMAILS`, documented as "after registering".
