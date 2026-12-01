---
change_id: owner-probes-obsidian-sync
title: "The Obsidian Sync source is proven on a real subscription"
status: backlog
roadmap_item: VL-13
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
One standard and one end-to-end encrypted vault connect, pick folders and sync a few notes on a real Obsidian Sync subscription, before the release that enables that source; the hosted version never stores the vault password.

## Context
From the owner queue entry `oq-34a966f1b8` (VC-22) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the Obsidian Sync source was built on fakes only.

Steps for the owner:
1. With a real subscription: connect a standard vault and an end-to-end vault, pick folders, sync a few notes.
2. Report the result; a failure becomes a fix item.

References: context/archive (VC-22).

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
