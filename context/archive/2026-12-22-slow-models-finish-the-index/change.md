---
change_id: slow-models-finish-the-index
title: "A slow embedding model gets through the vault, and no copy is left without a row"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An index step asks the model for no more than it can answer in time, and erasure finds every copied note.

## Context

Important finding of the third review round in issue #94: a step sent all passages of up to 20 notes in one call with a thirty-second limit. A model on a CPU could miss it, and the next step repeated the same call for ever, without even the search by words. Minor findings of the round in the erasure ride along.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- A call holds at most 64 passages, and a step stops reading notes at that size; when a call for several notes fails, the first is tried alone.
- A deletion or purge locks the account before it reads its copies, so a step in flight adds none behind it.
- The purge no longer deletes passages before their notes, which could deadlock with an index step.
- An item dropped from a run takes along an object written before its row.
