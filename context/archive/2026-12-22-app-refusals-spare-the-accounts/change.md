---
change_id: app-refusals-spare-the-accounts
title: "A refusal of the product's own app no longer disconnects every account"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A wrong key or a rate limit of the operator's GitHub or Dropbox app is a wait and an alert, not a lost connection of each account.

## Context

Two important findings of the fifth review round in issue #94. A refused GitHub App key marked every GitHub source it met as disconnected, and only each person's own visit brought it back. And an embedding server that takes fewer texts a call than a step holds stopped an account's index at its first long note.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `mintToken` tells a refused App (401) and a rate limit from an installation that is gone.
- `rate-limit.ts` reads GitHub's limits for both the token and the repository calls.
- The same for Dropbox: only a withdrawn grant disconnects.
- A single note whose call the server refuses is embedded in smaller calls too, not only after a timeout.
