---
change_id: hosted-measuring-run
title: "The measured goals hold on the hosted instance"
status: backlog
roadmap_item: VL-15
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
After the first release and on the owner's word, one measuring run repeats the measured goals on Workers, Neon and R2 (the real-model search is a paid call) and its table replaces the one in `docs/measurements.md`; the gaps in `context/backlog/measured-gaps.md` are closed.

## Context
From the owner queue entry `oq-37964a58c4` (VC-23) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: every target was met on fakes only.

Steps for the owner:
1. Say the word for one measuring run (paid model calls included).

References: docs/measurements.md; context/backlog/measured-gaps.md.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
