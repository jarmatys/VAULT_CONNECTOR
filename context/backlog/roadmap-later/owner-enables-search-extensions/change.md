---
change_id: owner-enables-search-extensions
title: "Keyword and meaning search work on Neon and Workers AI"
status: backlog
roadmap_item: VL-3
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
`pg_trgm` is enabled next to `vector` on Neon, the API token carries the Workers AI permission (Read), and, only on the owner's yes for the paid calls, `npm run index:hit-rate` against bge-m3 reports 90% or more.

## Context
From the owner queue entry `oq-d028913deb` (VC-10) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: without the extensions the search migration cannot run, and without Workers AI the index is keyword-only.

Steps for the owner:
1. On Neon as the owner role: `CREATE EXTENSION vector; CREATE EXTENSION pg_trgm;`.
2. Add the Workers AI permission (Read) to the Cloudflare API token.
3. Optional, paid: `EMBEDDINGS_URL=<endpoint serving bge-m3> npm run index:hit-rate` (exit 0 at 90% or more).

References: docs/deployment.md, Owner steps 2, 7.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
