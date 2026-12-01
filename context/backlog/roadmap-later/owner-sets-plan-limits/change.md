---
change_id: owner-sets-plan-limits
title: "Every plan has its real limits"
status: backlog
roadmap_item: VL-12
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
Each plan's limits (notes, storage in MiB, searches a month) for the trial, the paid plans and the read-only state are set in `src/lib/plans.ts` through a pull request; prices already set (5.00 EUR a month, 50.00 EUR a year).

## Context
From the owner queue entry `oq-313fb34630` (VC-14) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the hosted instance enforces the limits; today they are placeholders.

Steps for the owner:
1. Give the numbers for each plan (an agent writes the pull request).

References: src/lib/plans.ts; docs/deployment.md, Owner steps 7 (Plan limits).

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
