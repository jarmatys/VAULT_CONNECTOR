---
change_id: owner-creates-sign-in-github-app
title: "Users sign in with GitHub"
status: backlog
roadmap_item: VL-5
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
One GitHub App for sign-in and the vault source exists with the callback `<APP_ORIGIN>/api/auth/oidc/github/callback`, "Email addresses: read-only" and "Contents: read-only", and its `GH_AUTH_CLIENT_ID` and `GH_AUTH_CLIENT_SECRET` are in `production`.

## Context
From the owner queue entry `oq-fa006b56ca` (VC-5, VC-6) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: sign-in with GitHub is the main way into the panel.

Steps for the owner:
1. Create the GitHub App on the product's own account with the callback and permissions above.
2. Put its client id and secret into `production` as `GH_AUTH_CLIENT_ID` and `GH_AUTH_CLIENT_SECRET`.

References: docs/deployment.md, Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
