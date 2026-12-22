---
change_id: s3-listing-is-bounded
title: "A bucket's listing is read in bounded time, whatever the endpoint answers"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An S3-compatible endpoint named by an account cannot keep the server busy with its listing answers.

## Context

Two important findings of the review in issue #94, both about the listing of the bucket source: the time to read one page and the number of pages read.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `parseListObjectsPage` reads a page in one pass (`indexOf` instead of a regular expression per tag).
- `listTree` counts every listed object, reads at most twice the pages a full listing needs and ends after a minute.
