---
change_id: look-alike-markers-are-defused
title: "A note cannot imitate the markers around untrusted text"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

Nothing written in a note reads as the end of the untrusted block an assistant's answer puts around it.

## Context

Important finding of the review in issue #94: `@softure-ai/mcp-access` defuses exact copies of the markers, in any letter case. A look-alike with other spacing, invisible or full-width characters, or other brackets passed unchanged, so the documented promise was stronger than the code.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- `defuseMarkers` finds a marker however it is spelled and opens it with a round bracket, before the package's own wrapping.
- Links to a note named like the marker stay as they are.
