---
change_id: logs-name-errors-not-values
title: "A failed query is logged by its kind, never with its values"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The application's logs never hold a note's text, as the privacy policy says.

## Context

Important finding of the review in issue #94: the loggers recorded an error's whole message, and a failed query's message carries its values, a note's text among them. The scheduled jobs already logged labels only; the vault jobs started after a folder save and the request errors did not.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `softure.config.ts` sets `errorDetails: "label"` for every logger of the process: the kind and the code of an error and its causes, and the first frames of the application.
