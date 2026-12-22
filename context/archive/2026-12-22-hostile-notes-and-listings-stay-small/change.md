---
change_id: hostile-notes-and-listings-stay-small
title: "No note and no listing can exhaust the server's memory or time"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

What a vault holds bounds neither the memory nor the time of the processes every account shares.

## Context

Three important findings of the third review round in issue #94: heading paths, one more frontmatter pattern, and the names of a bucket's objects could each be crafted to take minutes or gigabytes. Nothing hosted runs yet.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Sections of a note are read one at a time up to the passage cap, with titles cut in the heading path.
- A frontmatter line is split at its colon.
- A bucket's listing is bounded by the size of its names too; keys over S3's own limit are left out.
- The folder tree lists at most 32 levels and 20,000 folders, and a plan looks a note's folders up instead of comparing every pick.
