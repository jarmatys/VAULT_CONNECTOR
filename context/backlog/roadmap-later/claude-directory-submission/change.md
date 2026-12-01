---
change_id: claude-directory-submission
title: "The connector is listed in the Claude directory"
status: backlog
roadmap_item: VL-16
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
A reviewer account exists (`content/reviewer-vault/` in its own bucket with a read-only key, `REVIEWER_VAULT_*`, `npm run reviewer -- --email=<reviewer address> --days=30`), the connector is submitted with the MCP endpoint, docs and privacy policy, and the account is removed after the review.

## Context
From the owner queue entry `oq-2ad15421ee` (VC-17) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the directory listing is the hosted product's main channel.

Steps for the owner:
1. Upload `content/reviewer-vault/` to a bucket of its own with one read-only token.
2. Run `npm run reviewer -- --email=<reviewer address> --days=30` with the production values; check `/docs/directory-checklist`.
3. Submit the connector in the Claude directory's form; remove the account after the review.

References: docs/deployment.md, Owner steps 13.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
