---
change_id: owner-creates-dropbox-app
title: "A Dropbox folder can be connected as the vault source"
status: backlog
roadmap_item: VL-11
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
A scoped Dropbox app with only `files.metadata.read` and `files.content.read`, redirect URI `https://<APP_DOMAIN>/panel/source/dropbox/callback`, in production status, with `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` in `production`.

## Context
From the owner queue entry `oq-4f30b7e9af` (VC-21) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the Worker requires both values; Dropbox is one of the vault sources.

Steps for the owner:
1. Create the app in the Dropbox App Console with the two read permissions and the redirect URI.
2. Set `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` in `production`; apply for production status once tested.

References: docs/deployment.md, Owner steps 6.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
