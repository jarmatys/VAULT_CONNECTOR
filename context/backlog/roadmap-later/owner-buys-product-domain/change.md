---
change_id: owner-buys-product-domain
title: "The product's domain is bought and set"
status: backlog
roadmap_item: VL-1
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
The product's domain is bought on the product's own Cloudflare account, its zone kept there with Always Use HTTPS and HSTS on, and `APP_DOMAIN` and `APP_ORIGIN` set as repository variables.

## Context
From the owner queue entry `oq-4fd04feaea` (VC-4) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: every callback, webhook and the release's verify step need the real address; until then they are placeholders.

Steps for the owner:
1. Buy the domain (planned: vaultconnector.app) on the product's own Cloudflare account.
2. SSL/TLS → Edge Certificates: turn on Always Use HTTPS and HSTS (max-age of at least six months).
3. Set the repository variables `APP_DOMAIN` and `APP_ORIGIN`.

References: docs/deployment.md, Owner steps 1; Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
