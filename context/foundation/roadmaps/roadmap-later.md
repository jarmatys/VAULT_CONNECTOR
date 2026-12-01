---
project: "VaultConnector"
roadmap: later
version: 1
status: waiting
trigger: "the owner picks an item up"
backlog: context/backlog/roadmap-later/
prd_version: 4
created: 2026-12-01
updated: 2026-12-01
---

# Roadmap later: what waits for the owner before the hosted product can go live

> Run-wide orders, read by orchestrators (not parsed):
> - **The project is paused** (owner, 2026-12-01: <!-- language: pl -->"wszystko co czeka na mnie w tym projekcie rozpisz jako kolejna roadpampe item po iteme i zrob ją jako roadmap later do realizacji jak wrocimy do tematu a porjekt powinen byc zapausowany"<!-- /language -->). No item here starts, no
>   thread is opened for it and no scheduled task runs for the project until the owner raises the topic again.
> - Later roadmap (WORKFLOW §5.1, §8.6): never promoted as a whole; an item leaves it when the owner raises it.
> - Numbering: prefix `VL`, VL-1 to VL-18; the next free ID is VL-19.
> - VL-1 to VL-13, VL-15 and VL-16 are the fifteen owner-queue entries of the archived roadmap `hosted-product`
>   (`archive/2026-11-18-roadmap.md`, `## Before the next release`), ticked there `— later: → VL-N`; VL-14, VL-17 and
>   VL-18 are owner steps that were not in the queue (the first release word and two optional decisions).
> - Release: only on the owner's word (`release.owner: true`); nothing is deployed before VL-14's word.
> - Every item is `Mode: owner`: an account, money, a secret or a decision only the owner has.

## At a glance

| ID | Change | Outcome | Depends on | Mode | Status |
| --- | --- | --- | --- | --- | --- |
| **VL-1** | `owner-buys-product-domain` | the product's domain is bought on the product's own Cloudflare account, its zone kept there with Always Use HTTPS and HSTS on, and `APP_DOMAIN` and `APP_ORIGIN` set as repository variables | — | owner | blocked (owner step: see item) |
| **VL-2** | `owner-opens-cloudflare-and-neon` | a dedicated Cloudflare account (Workers Paid, Hyperdrive, two R2 buckets in the EU jurisdiction, DNS), a Neon project in an EU region with `vector`, two database roles, the age key pair, the Cloudflare API token and the GitHub environments `production` and `backup-verify` filled with the values `docs/deployment.md` names | VL-1 | owner | blocked (owner step: see item) |
| **VL-3** | `owner-enables-search-extensions` | `pg_trgm` is enabled next to `vector` on Neon, the API token carries the Workers AI permission (Read), and, only on the owner's yes for the paid calls, `npm run index:hit-rate` against bge-m3 reports 90% or more | VL-2 | owner | blocked (owner step: see item) |
| **VL-4** | `owner-sets-up-mail-sending` | a mail sending domain is verified with the provider and `RESEND_API_KEY` (sending access to that domain only), `MAIL_FROM` and `MAILING_UNSUBSCRIBE_SECRET` are in the `production` environment | VL-1 | owner | blocked (owner step: see item) |
| **VL-5** | `owner-creates-sign-in-github-app` | one GitHub App for sign-in and the vault source exists with the callback `<APP_ORIGIN>/api/auth/oidc/github/callback`, "Email addresses: read-only" and "Contents: read-only", and its `GH_AUTH_CLIENT_ID` and `GH_AUTH_CLIENT_SECRET` are in `production` | VL-1 | owner | blocked (owner step: see item) |
| **VL-6** | `owner-configures-source-github-app` | the same GitHub App also has "Metadata: read-only", the Setup URL `<APP_ORIGIN>/panel/source/github/setup`, a second callback `<APP_ORIGIN>/panel/source/github/callback`, a private key and the push webhook; `GH_APP_ID`, `GH_APP_SLUG` and `GH_APP_PRIVATE_KEY` are in `production` | VL-5 | owner | blocked (owner step: see item) |
| **VL-7** | `owner-connects-observability` | `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` point at the product's own observability stack, the contact point `VaultConnector operator` exists, `npm run grafana:alerts -- --commit` applied `grafana/alert-rules.json`, and `ALERTS_MAIL_TO` and `ADMIN_EMAILS` are set | VL-14 | owner | blocked (owner step: see item) |
| **VL-8** | `owner-opens-stripe-account` | the product's own Stripe account has a restricted key (Checkout Sessions write, Refunds write) as `STRIPE_SECRET_KEY` and a webhook `<APP_ORIGIN>/api/billing/webhook` (`checkout.session.completed`, `charge.refunded`) whose secret is `STRIPE_WEBHOOK_SECRET`, both in `production`; prices stay 5.00 EUR a month and 50.00 EUR a year, grace `GRACE_DAYS` 30 | VL-1 | owner | blocked (owner step: see item) |
| **VL-9** | `owner-names-operator` | `OPERATOR_NAME` and `OPERATOR_CONTACT` are set (read at build time) and the privacy policy and the terms show them | — | owner | blocked (owner step: see item) |
| **VL-10** | `owner-generates-vault-source-keys` | `VAULT_SOURCE_KEYS` generated with `npx softure-connections key` is in the `production` environment's secrets | VL-2 | owner | blocked (owner step: see item) |
| **VL-11** | `owner-creates-dropbox-app` | a scoped Dropbox app with only `files.metadata.read` and `files.content.read`, redirect URI `https://<APP_DOMAIN>/panel/source/dropbox/callback`, in production status, with `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` in `production` | VL-1 | owner | blocked (owner step: see item) |
| **VL-12** | `owner-sets-plan-limits` | each plan's limits (notes, storage in MiB, searches a month) for the trial, the paid plans and the read-only state are set in `src/lib/plans.ts` through a pull request; prices already set (5.00 EUR a month, 50.00 EUR a year) | — | owner | blocked (owner step: see item) |
| **VL-13** | `owner-probes-obsidian-sync` | one standard and one end-to-end encrypted vault connect, pick folders and sync a few notes on a real Obsidian Sync subscription, before the release that enables that source; the hosted version never stores the vault password | VL-10, VL-14 | owner | blocked (owner step: see item) |
| **VL-14** | `first-hosted-release` | on the owner's word for the release, `auto-release` runs on `master`, `release` finishes green (migrate, deploy, verify), `https://<APP_DOMAIN>/api/health` answers, `PRODUCTION_LIVE=true` is set and the first `backup` and `backup verify` are green | VL-1, VL-2, VL-3, VL-4, VL-5, VL-6, VL-8, VL-9, VL-10, VL-11, VL-12 | owner | blocked (owner step: the owner's release word) |
| **VL-15** | `hosted-measuring-run` | after the first release and on the owner's word, one measuring run repeats the measured goals on Workers, Neon and R2 (the real-model search is a paid call) and its table replaces the one in `docs/measurements.md`; the gaps in `context/backlog/measured-gaps.md` are closed | VL-14 | owner | blocked (owner step: see item) |
| **VL-16** | `claude-directory-submission` | a reviewer account exists (`content/reviewer-vault/` in its own bucket with a read-only key, `REVIEWER_VAULT_*`, `npm run reviewer -- --email=<reviewer address> --days=30`), the connector is submitted with the MCP endpoint, docs and privacy policy, and the account is removed after the review | VL-14 | owner | blocked (owner step: see item) |
| **VL-17** | `gitguardian-false-positives` | the GitGuardian findings on test fixtures that gitleaks passes are marked "Skip: false positive" in the GitGuardian dashboard, so the check is green again (optional) | — | owner | blocked (owner step: owner decision) |
| **VL-18** | `self-host-image-on-ghcr` | on the owner's decision (registry, tags, signing), a workflow publishes the self-host image to GHCR and `VAULTCONNECTOR_IMAGE` defaults to it, so an update is a pull (optional) | — | owner | blocked (owner step: owner decision) |

## Order

Accounts first, then the values the Worker requires, then the first release, then what needs a live instance.
VL-1 (domain) unlocks the callbacks and webhooks; VL-2 (Cloudflare, Neon, R2, GitHub environments) unlocks the
database, storage and keys; VL-3 to VL-12 can be done in any order once those two exist; VL-14 (the first release)
waits for all of them except VL-7, VL-13 and the optional VL-17, VL-18; VL-7 (alerts), VL-13 (Obsidian Sync probe),
VL-15 (measuring run) and VL-16 (Claude directory) need the live instance.

## Items

### VL-1: The product's domain is bought and set

From the owner queue entry `oq-4fd04feaea` (VC-4) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-buys-product-domain`
- **Status:** blocked (owner step: see item)
- **Outcome:** the product's domain is bought on the product's own Cloudflare account, its zone kept there with Always Use HTTPS and HSTS on, and `APP_DOMAIN` and `APP_ORIGIN` set as repository variables
- **Why:** every callback, webhook and the release's verify step need the real address; until then they are placeholders
- **Steps:**
  1. Buy the domain (planned: vaultconnector.app) on the product's own Cloudflare account.
  2. SSL/TLS → Edge Certificates: turn on Always Use HTTPS and HSTS (max-age of at least six months).
  3. Set the repository variables `APP_DOMAIN` and `APP_ORIGIN`.
- **Prerequisites:** —
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 1; Values`
- **Input:** `context/backlog/roadmap-later/owner-buys-product-domain/change.md`

### VL-2: The hosting accounts and production values exist

From the owner queue entry `oq-9ae87181e7` (VC-4) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-opens-cloudflare-and-neon`
- **Status:** blocked (owner step: see item)
- **Outcome:** a dedicated Cloudflare account (Workers Paid, Hyperdrive, two R2 buckets in the EU jurisdiction, DNS), a Neon project in an EU region with `vector`, two database roles, the age key pair, the Cloudflare API token and the GitHub environments `production` and `backup-verify` filled with the values `docs/deployment.md` names
- **Why:** nothing can be released without an account to run on, a database and the production values
- **Steps:**
  1. Neon: a project in an EU region, Postgres 17, a migrator role (`MIGRATE_DATABASE_URL`) and an app role.
  2. Hyperdrive: `npx wrangler hyperdrive create vaultconnector --connection-string="<URL of the app role>"`, the id as `HYPERDRIVE_ID`.
  3. R2 backup bucket (EU, object lock 30 days, lifecycle 31 days) with a write-only and a read-only token; R2 note bucket (EU) with one read-write token (`VAULT_S3_*`) and `VAULT_STORAGE_KEY_SECRET`.
  4. Age key pair: `age-keygen -o vaultconnector-backup.key` (`BACKUP_AGE_RECIPIENT`, `BACKUP_AGE_IDENTITY`), the file kept offline.
  5. Cloudflare API token (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) with the permissions in the table.
  6. GitHub: environments `production` (branches and tags `master`, `v*`) and `backup-verify` with the values above.
- **Prerequisites:** VL-1
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 2–6, 8, 9; Values`
- **Input:** `context/backlog/roadmap-later/owner-opens-cloudflare-and-neon/change.md`

### VL-3: Keyword and meaning search work on Neon and Workers AI

From the owner queue entry `oq-d028913deb` (VC-10) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-enables-search-extensions`
- **Status:** blocked (owner step: see item)
- **Outcome:** `pg_trgm` is enabled next to `vector` on Neon, the API token carries the Workers AI permission (Read), and, only on the owner's yes for the paid calls, `npm run index:hit-rate` against bge-m3 reports 90% or more
- **Why:** without the extensions the search migration cannot run, and without Workers AI the index is keyword-only
- **Steps:**
  1. On Neon as the owner role: `CREATE EXTENSION vector; CREATE EXTENSION pg_trgm;`.
  2. Add the Workers AI permission (Read) to the Cloudflare API token.
  3. Optional, paid: `EMBEDDINGS_URL=<endpoint serving bge-m3> npm run index:hit-rate` (exit 0 at 90% or more).
- **Prerequisites:** VL-2
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 2, 7`
- **Input:** `context/backlog/roadmap-later/owner-enables-search-extensions/change.md`

### VL-4: The product sends mail from its own domain

From the owner queue entry `oq-97ed1487cc` (VC-2, VC-5) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-sets-up-mail-sending`
- **Status:** blocked (owner step: see item)
- **Outcome:** a mail sending domain is verified with the provider and `RESEND_API_KEY` (sending access to that domain only), `MAIL_FROM` and `MAILING_UNSUBSCRIBE_SECRET` are in the `production` environment
- **Why:** the waitlist, sign-in and account mail need a sender; the Worker refuses to start without these values
- **Steps:**
  1. Verify the sending domain with the mail provider.
  2. Create a key with sending access to that domain only: `RESEND_API_KEY`.
  3. Set `MAIL_FROM` (e.g. `VaultConnector <hello@…>`) and `MAILING_UNSUBSCRIBE_SECRET` (`openssl rand -hex 32`).
- **Prerequisites:** VL-1
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Values`
- **Input:** `context/backlog/roadmap-later/owner-sets-up-mail-sending/change.md`

### VL-5: Users sign in with GitHub

From the owner queue entry `oq-fa006b56ca` (VC-5, VC-6) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-creates-sign-in-github-app`
- **Status:** blocked (owner step: see item)
- **Outcome:** one GitHub App for sign-in and the vault source exists with the callback `<APP_ORIGIN>/api/auth/oidc/github/callback`, "Email addresses: read-only" and "Contents: read-only", and its `GH_AUTH_CLIENT_ID` and `GH_AUTH_CLIENT_SECRET` are in `production`
- **Why:** sign-in with GitHub is the main way into the panel
- **Steps:**
  1. Create the GitHub App on the product's own account with the callback and permissions above.
  2. Put its client id and secret into `production` as `GH_AUTH_CLIENT_ID` and `GH_AUTH_CLIENT_SECRET`.
- **Prerequisites:** VL-1
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Values`
- **Input:** `context/backlog/roadmap-later/owner-creates-sign-in-github-app/change.md`

### VL-6: A GitHub repository can be connected as the vault source

From the owner queue entry `oq-31fe2b6400` (VC-6) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-configures-source-github-app`
- **Status:** blocked (owner step: see item)
- **Outcome:** the same GitHub App also has "Metadata: read-only", the Setup URL `<APP_ORIGIN>/panel/source/github/setup`, a second callback `<APP_ORIGIN>/panel/source/github/callback`, a private key and the push webhook; `GH_APP_ID`, `GH_APP_SLUG` and `GH_APP_PRIVATE_KEY` are in `production`
- **Why:** the git source is the first and main vault source
- **Steps:**
  1. On the GitHub App from VL-5 add the permission, Setup URL, second callback and the webhook (event "Push").
  2. Generate a private key; set `GH_APP_ID`, `GH_APP_SLUG`, `GH_APP_PRIVATE_KEY` (and the webhook secret) in `production`.
- **Prerequisites:** VL-5
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 6; Values`
- **Input:** `context/backlog/roadmap-later/owner-configures-source-github-app/change.md`

### VL-7: Logs, traces and operator alerts reach the product's own stack

From the owner queue entry `oq-6caadd6598` (VC-13) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-connects-observability`
- **Status:** blocked (owner step: see item)
- **Outcome:** `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` point at the product's own observability stack, the contact point `VaultConnector operator` exists, `npm run grafana:alerts -- --commit` applied `grafana/alert-rules.json`, and `ALERTS_MAIL_TO` and `ADMIN_EMAILS` are set
- **Why:** without it nobody learns that production broke
- **Steps:**
  1. Create the observability account and put the OTLP endpoint and headers into `production`.
  2. Create the contact point `VaultConnector operator`; set `ALERTS_MAIL_TO` and `ADMIN_EMAILS`.
  3. After the first release sends logs: `GRAFANA_URL=… GRAFANA_TOKEN=… npm run grafana:alerts`, then `-- --commit`; `npx softure-alerts test`.
- **Prerequisites:** VL-14
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 12; Operator alerts`
- **Input:** `context/backlog/roadmap-later/owner-connects-observability/change.md`

### VL-8: Users can pay for a plan

From the owner queue entry `oq-ea545f1511` (VC-15) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-opens-stripe-account`
- **Status:** blocked (owner step: see item)
- **Outcome:** the product's own Stripe account has a restricted key (Checkout Sessions write, Refunds write) as `STRIPE_SECRET_KEY` and a webhook `<APP_ORIGIN>/api/billing/webhook` (`checkout.session.completed`, `charge.refunded`) whose secret is `STRIPE_WEBHOOK_SECRET`, both in `production`; prices stay 5.00 EUR a month and 50.00 EUR a year, grace `GRACE_DAYS` 30
- **Why:** the Worker requires both secrets; the hosted product is paid
- **Steps:**
  1. Open the Stripe account for the product.
  2. Create the restricted key and the webhook endpoint above; put both secrets into `production`.
- **Prerequisites:** VL-1
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 7 (Payment)`
- **Input:** `context/backlog/roadmap-later/owner-opens-stripe-account/change.md`

### VL-9: The legal pages name the operator

From the owner queue entry `oq-320c33464e` (VC-3) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-names-operator`
- **Status:** blocked (owner step: see item)
- **Outcome:** `OPERATOR_NAME` and `OPERATOR_CONTACT` are set (read at build time) and the privacy policy and the terms show them
- **Why:** the privacy policy and the terms must name the operator before anyone signs up
- **Steps:**
  1. Decide who operates the hosted service and its contact address.
  2. Set `OPERATOR_NAME` and `OPERATOR_CONTACT`.
- **Prerequisites:** —
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Values`
- **Input:** `context/backlog/roadmap-later/owner-names-operator/change.md`

### VL-10: Stored source credentials are encrypted with the product's keys

From the owner queue entry `oq-8e549f6876` (VC-20) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-generates-vault-source-keys`
- **Status:** blocked (owner step: see item)
- **Outcome:** `VAULT_SOURCE_KEYS` generated with `npx softure-connections key` is in the `production` environment's secrets
- **Why:** the Worker requires it; the bucket, Dropbox and Obsidian Sync sources store credentials under it
- **Steps:**
  1. Run `npx softure-connections key` on the owner's machine.
  2. Put the output into `production` as the secret `VAULT_SOURCE_KEYS`.
- **Prerequisites:** VL-2
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 6`
- **Input:** `context/backlog/roadmap-later/owner-generates-vault-source-keys/change.md`

### VL-11: A Dropbox folder can be connected as the vault source

From the owner queue entry `oq-4f30b7e9af` (VC-21) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-creates-dropbox-app`
- **Status:** blocked (owner step: see item)
- **Outcome:** a scoped Dropbox app with only `files.metadata.read` and `files.content.read`, redirect URI `https://<APP_DOMAIN>/panel/source/dropbox/callback`, in production status, with `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` in `production`
- **Why:** the Worker requires both values; Dropbox is one of the vault sources
- **Steps:**
  1. Create the app in the Dropbox App Console with the two read permissions and the redirect URI.
  2. Set `DROPBOX_APP_KEY` and `DROPBOX_APP_SECRET` in `production`; apply for production status once tested.
- **Prerequisites:** VL-1
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 6`
- **Input:** `context/backlog/roadmap-later/owner-creates-dropbox-app/change.md`

### VL-12: Every plan has its real limits

From the owner queue entry `oq-313fb34630` (VC-14) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-sets-plan-limits`
- **Status:** blocked (owner step: see item)
- **Outcome:** each plan's limits (notes, storage in MiB, searches a month) for the trial, the paid plans and the read-only state are set in `src/lib/plans.ts` through a pull request; prices already set (5.00 EUR a month, 50.00 EUR a year)
- **Why:** the hosted instance enforces the limits; today they are placeholders
- **Steps:**
  1. Give the numbers for each plan (an agent writes the pull request).
- **Prerequisites:** —
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `src/lib/plans.ts; docs/deployment.md, Owner steps 7 (Plan limits)`
- **Input:** `context/backlog/roadmap-later/owner-sets-plan-limits/change.md`

### VL-13: The Obsidian Sync source is proven on a real subscription

From the owner queue entry `oq-34a966f1b8` (VC-22) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `owner-probes-obsidian-sync`
- **Status:** blocked (owner step: see item)
- **Outcome:** one standard and one end-to-end encrypted vault connect, pick folders and sync a few notes on a real Obsidian Sync subscription, before the release that enables that source; the hosted version never stores the vault password
- **Why:** the Obsidian Sync source was built on fakes only
- **Steps:**
  1. With a real subscription: connect a standard vault and an end-to-end vault, pick folders, sync a few notes.
  2. Report the result; a failure becomes a fix item.
- **Prerequisites:** VL-10, VL-14
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `context/archive (VC-22)`
- **Input:** `context/backlog/roadmap-later/owner-probes-obsidian-sync/change.md`

### VL-14: The hosted instance is live

Added on 2026-12-01 with the pause: an owner step that was not in the owner queue.

- **Change ID:** `first-hosted-release`
- **Status:** blocked (owner step: the owner's release word)
- **Outcome:** on the owner's word for the release, `auto-release` runs on `master`, `release` finishes green (migrate, deploy, verify), `https://<APP_DOMAIN>/api/health` answers, `PRODUCTION_LIVE=true` is set and the first `backup` and `backup verify` are green
- **Why:** nothing is deployed without the owner's explicit word (owner, 2026-11-24)
- **Steps:**
  1. Give the word for the first release (nothing is deployed before it).
  2. An agent runs Actions → `auto-release` on `master`, watches it, checks `/api/health`, sets `PRODUCTION_LIVE=true` and runs `backup` and `backup verify`.
- **Prerequisites:** VL-1, VL-2, VL-3, VL-4, VL-5, VL-6, VL-8, VL-9, VL-10, VL-11, VL-12
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 10, 11; The path of a release`
- **Input:** `context/backlog/roadmap-later/first-hosted-release/change.md`

### VL-15: The measured goals hold on the hosted instance

From the owner queue entry `oq-37964a58c4` (VC-23) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `hosted-measuring-run`
- **Status:** blocked (owner step: see item)
- **Outcome:** after the first release and on the owner's word, one measuring run repeats the measured goals on Workers, Neon and R2 (the real-model search is a paid call) and its table replaces the one in `docs/measurements.md`; the gaps in `context/backlog/measured-gaps.md` are closed
- **Why:** every target was met on fakes only
- **Steps:**
  1. Say the word for one measuring run (paid model calls included).
- **Prerequisites:** VL-14
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/measurements.md; context/backlog/measured-gaps.md`
- **Input:** `context/backlog/roadmap-later/hosted-measuring-run/change.md`

### VL-16: The connector is listed in the Claude directory

From the owner queue entry `oq-2ad15421ee` (VC-17) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01.

- **Change ID:** `claude-directory-submission`
- **Status:** blocked (owner step: see item)
- **Outcome:** a reviewer account exists (`content/reviewer-vault/` in its own bucket with a read-only key, `REVIEWER_VAULT_*`, `npm run reviewer -- --email=<reviewer address> --days=30`), the connector is submitted with the MCP endpoint, docs and privacy policy, and the account is removed after the review
- **Why:** the directory listing is the hosted product's main channel
- **Steps:**
  1. Upload `content/reviewer-vault/` to a bucket of its own with one read-only token.
  2. Run `npm run reviewer -- --email=<reviewer address> --days=30` with the production values; check `/docs/directory-checklist`.
  3. Submit the connector in the Claude directory's form; remove the account after the review.
- **Prerequisites:** VL-14
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `docs/deployment.md, Owner steps 13`
- **Input:** `context/backlog/roadmap-later/claude-directory-submission/change.md`

### VL-17: GitGuardian stops flagging test fixtures

Added on 2026-12-01 with the pause: an owner step that was not in the owner queue.

- **Change ID:** `gitguardian-false-positives`
- **Status:** blocked (owner step: owner decision)
- **Outcome:** the GitGuardian findings on test fixtures that gitleaks passes are marked "Skip: false positive" in the GitGuardian dashboard, so the check is green again (optional)
- **Why:** the external, non-required check shows red on pull requests (precedent: VC-18, VC-22)
- **Steps:**
  1. In the GitGuardian dashboard mark the fixture findings as "Skip: false positive".
- **Prerequisites:** —
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `—`
- **Input:** `context/backlog/roadmap-later/gitguardian-false-positives/change.md`

### VL-18: Self-hosters pull a published image

Added on 2026-12-01 with the pause: an owner step that was not in the owner queue.

- **Change ID:** `self-host-image-on-ghcr`
- **Status:** blocked (owner step: owner decision)
- **Outcome:** on the owner's decision (registry, tags, signing), a workflow publishes the self-host image to GHCR and `VAULTCONNECTOR_IMAGE` defaults to it, so an update is a pull (optional)
- **Why:** today every self-hoster builds the image locally
- **Steps:**
  1. Decide whether to publish the image, and its registry, tags and signing; an agent then builds the workflow.
- **Prerequisites:** —
- **Touches (estimate):** no code unless named; `docs/deployment.md` when a step changes
- **Unknowns:** none beyond the owner's choices
- **Risk:** low; the code is merged and waits for this step
- **Baseline:** the release's verify and the panel show the value missing
- **PRD refs:** see `context/archive/2026-11-17-self-host-with-compose/reviews/impl-review.md (finding 2)`
- **Input:** `context/backlog/roadmap-later/self-host-image-on-ghcr/change.md`

## Before the next release

_None here: every step is an item above._

## Owner decisions and checks

_None._

## Decisions (auto)

- The fifteen owner-queue entries became fifteen items in their old order of dependence, one item per entry, so the
  owner can pick them up one by one; the two GitHub App entries stay separate (sign-in, source).
- The first release word, the GitGuardian false positives and the GHCR image were not in the owner queue; they were
  added so that everything waiting for the owner lives in one place.
- The deferred review findings in `context/backlog/measured-gaps.md` stay there (one topic, one place); VL-15 closes them.
