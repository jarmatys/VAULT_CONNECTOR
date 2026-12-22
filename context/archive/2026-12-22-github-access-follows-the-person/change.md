---
change_id: github-access-follows-the-person
title: "A GitHub vault stops with its reader's access"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A person who may no longer read a repository gets no new notes from it.

## Context

Important finding of the seventh review round in issue #94. The App's installation belongs to the repository's owner and outlives one person's access, and nothing asked about the person after linking.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Linking keeps the id of the GitHub account that connected the repository (migration 0011, one nullable column).
- Every sync step, folder listing and source check asks GitHub whether that account may still read the repository; if not, the source is disconnected.
- The privacy policy names the stored id.
