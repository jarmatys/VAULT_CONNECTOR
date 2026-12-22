---
change_id: deletion-during-a-sync-leaves-no-copy
title: "Deleting an account while its notes are being copied leaves no copy"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

Whatever a sync step is doing when an account is deleted, no copy of its notes stays in the store.

## Context

Important finding of the second review round in issue #94, a regression of `copies-made-after-a-purge-stay` from the same day (never released): a step in flight took a note's key off the erase queue although the deletion had just queued it, then wrote the object. Up to four copies stayed with no row and no queued erasure.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The sync takes a key off the erase queue only while its run still plans the note, and writes nothing once it does not.
- A key queued again waits its full delay again, so an older entry cannot be erased before the step in flight ends.
