---
change_id: copies-made-after-a-purge-stay
title: "A note copied again after a purge is not deleted by the purge's late erasure"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An account that pays again keeps the notes the sync copies back.

## Context

Finding of the review in issue #94: object keys are derived from the note's path, so a note copied again after the lapsed-account purge has the key the purge queued for erasure. The erase job then deleted the new copy, and nothing copied it back while the vault did not change.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The sync takes a note's key off the erase queue before it writes the copy.
- The erase job deletes an object only while it holds the key's queue row, so the two never cross.
