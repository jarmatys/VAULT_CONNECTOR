---
change_id: index-works-with-workers-ai
title: "Indexing and search work with a model that reports no tokens"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The hosted version's model, and a self-hosted model of any speed, index a whole vault.

## Context

Two important findings of the fourth review round in issue #94. Workers AI reports no token count; it reached the spend ledger as a number the ledger refuses, so every index step and every search by meaning would have failed after a paid call. And a note with more passages than a slow model embeds in one call blocked every note after it. Found before the first hosted release.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- An unreported token count is recorded as an estimate from the text's length.
- A single note whose call times out is embedded in calls half the size, down to one passage.
- The lease leaves room for it.
