---
change_id: self-host-image-on-ghcr
title: "Self-hosters pull a published image"
status: backlog
roadmap_item: VL-18
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
On the owner's decision (registry, tags, signing), a workflow publishes the self-host image to GHCR and `VAULTCONNECTOR_IMAGE` defaults to it, so an update is a pull (optional).

## Context
Added on 2026-12-01 with the pause: an owner step that was not in the owner queue. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: today every self-hoster builds the image locally.

Steps for the owner:
1. Decide whether to publish the image, and its registry, tags and signing; an agent then builds the workflow.

References: context/archive/2026-11-17-self-host-with-compose/reviews/impl-review.md (finding 2).

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
