---
change_id: gitguardian-false-positives
title: "GitGuardian stops flagging test fixtures"
status: backlog
roadmap_item: VL-17
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
The GitGuardian findings on test fixtures that gitleaks passes are marked "Skip: false positive" in the GitGuardian dashboard, so the check is green again (optional).

## Context
Added on 2026-12-01 with the pause: an owner step that was not in the owner queue. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the external, non-required check shows red on pull requests (precedent: VC-18, VC-22).

Steps for the owner:
1. In the GitGuardian dashboard mark the fixture findings as "Skip: false positive".

References: —.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
