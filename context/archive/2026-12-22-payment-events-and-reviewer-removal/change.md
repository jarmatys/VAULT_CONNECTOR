---
change_id: payment-events-and-reviewer-removal
title: "The guide names every payment event, and the reviewer's removal erases the copies"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An operator who follows the deployment guide grants every paid plan and leaves no copied note behind.

## Context

Two important findings of the third review round in issue #94. The guide listed two of the four Stripe events the billing package needs, so a payment by a delayed method would have granted nothing. The command that removes the directory reviewer's account did not say that it needs the note store's settings, and without them it reported success while the copies stayed. The round's cheap minor findings ride along.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `docs/deployment.md` and `.env.example` name all four events; a test holds them there.
- `npm run reviewer -- --remove` refuses to run without the note store's settings and removes nothing.
- Minor: a failed first copy is named to the assistant, status errors no longer blame GitHub for every source, a filter folds each note once, two more marker look-alikes, the backup check counts four tables.
