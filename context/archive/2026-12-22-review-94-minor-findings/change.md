---
change_id: review-94-minor-findings
title: "Minor findings of the security and quality review, fixed where cheap"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The cheap minor findings of the review in issue #94 are fixed; the rest is listed there with its reason.

## Context

Each item is small and independent; none changes what the product does beyond the fix.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- A public S3-compatible store on another port than 443 connects again: the guard lets through the endpoint's own port only.
- `search_vault` refuses a folder with a control character before the query is embedded.
- Workflows that hold secrets or push run third-party actions at a pinned commit; the backup check uses the locked backup package, and both workflows name its version.
- A test holds every server action and panel route to checking the session first.
- Guides: grants for the application's database role, a required reviewer for production, secrets kept out of the shell history, closing registration on a personal instance, Obsidian Sync named among the sources, stale statements corrected.
