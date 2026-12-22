---
change_id: review-94-last-minor-findings
title: "Minor findings of the last review round"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

Close the cheap minor findings of the round that found nothing critical or important.

## Context

Eighth review round in issue #94: 0 critical, 0 important.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- The account export carries the id of the GitHub account a repository is connected with, as the privacy policy says it is stored.
- A note whose path is too long for the database's index is skipped instead of stopping the account's sync.
- The guides name an R2 token type that exists, say that a GitHub vault connected before migration 0011 has to be connected once more, and the README says where the hosted version runs.
- The backup key's file is ignored by git and the image build.
