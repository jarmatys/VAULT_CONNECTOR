---
change_id: owner-opens-cloudflare-and-neon
title: "The hosting accounts and production values exist"
status: backlog
roadmap_item: VL-2
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
A dedicated Cloudflare account (Workers Paid, Hyperdrive, two R2 buckets in the EU jurisdiction, DNS), a Neon project in an EU region with `vector`, two database roles, the age key pair, the Cloudflare API token and the GitHub environments `production` and `backup-verify` filled with the values `docs/deployment.md` names.

## Context
From the owner queue entry `oq-9ae87181e7` (VC-4) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: nothing can be released without an account to run on, a database and the production values.

Steps for the owner:
1. Neon: a project in an EU region, Postgres 17, a migrator role (`MIGRATE_DATABASE_URL`) and an app role.
2. Hyperdrive: `npx wrangler hyperdrive create vaultconnector --connection-string="<URL of the app role>"`, the id as `HYPERDRIVE_ID`.
3. R2 backup bucket (EU, object lock 30 days, lifecycle 31 days) with a write-only and a read-only token; R2 note bucket (EU) with one read-write token (`VAULT_S3_*`) and `VAULT_STORAGE_KEY_SECRET`.
4. Age key pair: `age-keygen -o vaultconnector-backup.key` (`BACKUP_AGE_RECIPIENT`, `BACKUP_AGE_IDENTITY`), the file kept offline.
5. Cloudflare API token (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) with the permissions in the table.
6. GitHub: environments `production` (branches and tags `master`, `v*`) and `backup-verify` with the values above.

References: docs/deployment.md, Owner steps 2–6, 8, 9; Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
