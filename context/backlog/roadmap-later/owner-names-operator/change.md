---
change_id: owner-names-operator
title: "The legal pages name the operator"
status: backlog
roadmap_item: VL-9
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
`OPERATOR_NAME` and `OPERATOR_CONTACT` are set (read at build time) and the privacy policy and the terms show them.

## Context
From the owner queue entry `oq-320c33464e` (VC-3) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the privacy policy and the terms must name the operator before anyone signs up.

Steps for the owner:
1. Decide who operates the hosted service and its contact address.
2. Set `OPERATOR_NAME` and `OPERATOR_CONTACT`.

References: docs/deployment.md, Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
