---
change_id: github-limits-and-renames-keep-the-source
title: "A GitHub rate limit or a renamed repository no longer disconnects the vault"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The sync waits out GitHub's limits and follows a renamed repository without the person's help.

## Context

Two important findings of the third review round in issue #94. While a note was read, a refusal by GitHub's rate limit looked like a lost permission, so the first copy of a large vault could end disconnected until the person opened the source screen. A renamed repository had the same effect.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Every call to GitHub sees the answer's headers: `retry-after` or an exhausted hourly limit is a wait, with its length.
- A redirect is answered by calling the repository by its id, which survives a rename.
