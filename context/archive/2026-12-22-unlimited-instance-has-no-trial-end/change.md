---
change_id: unlimited-instance-has-no-trial-end
title: "A self-hosted instance no longer says or mails that access ends"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

On an instance without plan limits no account is told that its trial or access ends.

## Context

Important finding of the review in issue #94: billing's 14-day trial also ran where `PLAN_LIMITS=unlimited`, the self-hosted default. Accounts got mail pointing to a plan page that does not exist there, and from day 14 the status card and `vault_status` said "Access ended", while nothing was limited.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `selectBillingSchedules` and `selectBillingHandlers` leave out the access reminders on an unlimited instance.
- The plan is called "No plan limits" there, in the panel and in `vault_status`.
