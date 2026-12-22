---
change_id: restored-instance-copies-notes-again
title: "Notes are readable again after a restore or a lost note store"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

An operator who restores the database, or loses the note store, gets every note back without touching the vaults.

## Context

Important finding of the fifth review round in issue #94. The self-hosting guide backs up the database only and says the notes can be copied again, but the sync compares versions and saw nothing to copy, so every restored note was listed and never readable.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The guide's restore has a step that makes the worker copy everything again.
- A note asked for whose copy is missing is forgotten and copied again by the next sync, as the index step already did.
