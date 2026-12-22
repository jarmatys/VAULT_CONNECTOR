---
change_id: cron-entry-tested-on-workerd
title: "The Worker's scheduled entry runs in the e2e suite"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A change that breaks the Worker's Cron Trigger entry fails a pull request instead of the first production tick.

## Context

Important finding of the review in issue #94: no test reached `scheduled` in `worker.ts`. On Workers the suite ran jobs only through the request path, so erasures, purges, alerts, prunes and the five-minute checks had no test on workerd.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `e2e/scheduled.workers.spec.ts` fires the trigger on `wrangler dev` and waits until every schedule of the configuration has run its job to success.
- It is a project of `playwright.workers.config.ts` only, after every other spec.
