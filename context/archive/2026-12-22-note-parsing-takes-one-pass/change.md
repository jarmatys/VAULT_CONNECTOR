---
change_id: note-parsing-takes-one-pass
title: "Parsing a note takes one pass, whatever it holds"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

No note can keep the server busy while its headings and frontmatter are read.

## Context

Important finding of the second review round in issue #94: three patterns that read note text could take minutes on a small crafted note, and nothing could interrupt them. The job then stopped the background work of every account on the instance. Nothing hosted runs yet.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `readHeading` reads a heading line in one pass; the contents table and the passages share it.
- A comment after a frontmatter value is found with one search.
