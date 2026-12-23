---
change_id: note-content-encrypted-at-rest
title: "Note content is encrypted at rest with the instance's own keys"
status: archived
roadmap_item: null
issue: null
branch: claude/project-thread-0o07ux
created: 2026-12-23
updated: 2026-12-23
archived_at: 2026-12-23
---

## Intent

The text of a synced note is stored encrypted by the app under a key of its account, in the object store and in the
database, so neither store alone reveals what the notes say. Search keeps working.

## Context

The owner asked for this before the first deploy (2026-12-23). Today the copies in object storage and the passages and
table of contents in the database rely on the storage provider's encryption only. Source credentials are already sealed
by the app (`VAULT_SOURCE_KEYS`) and backups are encrypted with age.

## Constraints

- No new secret for the owner: keys are derived from `VAULT_STORAGE_KEY_SECRET`, which every instance with a note store
  already has.
- Keyword search keeps the five-letter prefix match; search by meaning is unchanged.
- No production data exists yet, so the migration starts every copy and index over instead of converting rows.
- No release, no deploy.

## Notes

- Frame skipped: the owner decided what to protect; the research records what stays readable and why.

## Done

- Copies in the note store, the table of contents' text and the passages' heading and body are sealed with AES-256-GCM
  under keys derived per account from `VAULT_STORAGE_KEY_SECRET`; keyword search runs on keyed prefix tokens.
- Migration 0012 widens the checks, drops the trigram index and starts every copy and index over.
- The docs page "Privacy and security" says what is encrypted and what search needs as it is.
