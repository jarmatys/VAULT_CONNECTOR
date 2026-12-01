---
change_id: first-hosted-release
title: "The hosted instance is live"
status: backlog
roadmap_item: VL-14
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
On the owner's word for the release, `auto-release` runs on `master`, `release` finishes green (migrate, deploy, verify), `https://<APP_DOMAIN>/api/health` answers, `PRODUCTION_LIVE=true` is set and the first `backup` and `backup verify` are green.

## Context
Added on 2026-12-01 with the pause: an owner step that was not in the owner queue. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: nothing is deployed without the owner's explicit word (owner, 2026-11-24).

Steps for the owner:
1. Give the word for the first release (nothing is deployed before it).
2. An agent runs Actions → `auto-release` on `master`, watches it, checks `/api/health`, sets `PRODUCTION_LIVE=true` and runs `backup` and `backup verify`.

References: docs/deployment.md, Owner steps 10, 11; The path of a release.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
