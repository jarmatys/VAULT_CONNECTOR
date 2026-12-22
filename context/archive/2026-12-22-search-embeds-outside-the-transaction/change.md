---
change_id: search-embeds-outside-the-transaction
title: "A slow embedding model no longer holds database connections"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

One account's parallel searches, or a slow model, cannot keep the rest of the application waiting for the database.

## Context

Important finding of the third review round in issue #94: a search asked the embedding model for the query's vector inside the transaction that counts the search, holding a connection and the account's usage row until the model answered. Twelve parallel searches with a one-second model delayed an unrelated query on the same pool by three seconds.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `search_vault` checks the allowance, embeds the query, then opens the counting transaction, which only reads the database.
- `embedQuery` is the one place that turns a query into a vector.
