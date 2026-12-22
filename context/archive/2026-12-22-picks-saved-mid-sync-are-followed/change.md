---
change_id: picks-saved-mid-sync-are-followed
title: "Folders picked or unpicked while a sync runs are followed at once"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A change of the shared folders is never lost, whatever the background sync is doing when it is saved.

## Context

Important finding of the review in issue #94: picks saved while a step was listing the source lost their request, so a newly picked folder was never copied and the copies of an unpicked one stayed stored until the vault changed at its source. The assistant's tools filter by the current picks on every call, so no unpicked note was served.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- A step takes the pending request before it reads the picks, together with the synced cursor of that moment.
- A step that found nothing to do starts the next one when a request arrived meanwhile.
- A run stops reading notes of a folder unpicked since it was planned.
