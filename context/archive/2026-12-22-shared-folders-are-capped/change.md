---
change_id: shared-folders-are-capped
title: "An account shares at most 500 folders"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

One account's searches cannot occupy the database every account shares.

## Context

Important finding of the fourth review round in issue #94: a search compares every passage with every picked folder, and the number of picks had no limit. Five thousand picks made one search take half a minute of database time.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Saving more than 500 folders, counted without those a picked folder already covers, is refused with a message that says what to do; nothing changes.
- Finding the folders a pick covers takes one pass.
