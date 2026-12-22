---
change_id: odd-notes-do-not-stop-the-vault
title: "One odd note no longer stops the sync or the index of a whole vault"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A note the database would refuse is stored in a form it takes, or skipped and counted, and every other note is still copied and indexed.

## Context

Important finding of the review in issue #94: a note saved as UTF-16, a very long heading, some ligatures or a very long path made a write fail. The step threw, the same note came first again on the next attempt, and neither the panel nor the operator heard of it. With an embedding model the index paid for the same batch on every attempt.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `decodeNoteText` drops the NUL character before a note is parsed or indexed; the stored copy keeps the note's own bytes.
- The heading path and the folded search text are cut to their columns' limits.
- A path the notes table cannot hold is skipped and counted with the files that are not notes.
- A sync step that throws on its last attempt counts as a failed sync for the operator's alert.
