---
change_id: owner-generates-vault-source-keys
title: "Stored source credentials are encrypted with the product's keys"
status: backlog
roadmap_item: VL-10
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
`VAULT_SOURCE_KEYS` generated with `npx softure-connections key` is in the `production` environment's secrets.

## Context
From the owner queue entry `oq-8e549f6876` (VC-20) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the Worker requires it; the bucket, Dropbox and Obsidian Sync sources store credentials under it.

Steps for the owner:
1. Run `npx softure-connections key` on the owner's machine.
2. Put the output into `production` as the secret `VAULT_SOURCE_KEYS`.

References: docs/deployment.md, Owner steps 6.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
