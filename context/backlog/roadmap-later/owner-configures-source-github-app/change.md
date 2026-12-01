---
change_id: owner-configures-source-github-app
title: "A GitHub repository can be connected as the vault source"
status: backlog
roadmap_item: VL-6
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
The same GitHub App also has "Metadata: read-only", the Setup URL `<APP_ORIGIN>/panel/source/github/setup`, a second callback `<APP_ORIGIN>/panel/source/github/callback`, a private key and the push webhook; `GH_APP_ID`, `GH_APP_SLUG` and `GH_APP_PRIVATE_KEY` are in `production`.

## Context
From the owner queue entry `oq-31fe2b6400` (VC-6) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the git source is the first and main vault source.

Steps for the owner:
1. On the GitHub App from VL-5 add the permission, Setup URL, second callback and the webhook (event "Push").
2. Generate a private key; set `GH_APP_ID`, `GH_APP_SLUG`, `GH_APP_PRIVATE_KEY` (and the webhook secret) in `production`.

References: docs/deployment.md, Owner steps 6; Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
