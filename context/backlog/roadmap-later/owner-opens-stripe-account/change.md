---
change_id: owner-opens-stripe-account
title: "Users can pay for a plan"
status: backlog
roadmap_item: VL-8
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
The product's own Stripe account has a restricted key (Checkout Sessions write, Refunds write) as `STRIPE_SECRET_KEY` and a webhook `<APP_ORIGIN>/api/billing/webhook` (`checkout.session.completed`, `charge.refunded`) whose secret is `STRIPE_WEBHOOK_SECRET`, both in `production`; prices stay 5.00 EUR a month and 50.00 EUR a year, grace `GRACE_DAYS` 30.

## Context
From the owner queue entry `oq-ea545f1511` (VC-15) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the Worker requires both secrets; the hosted product is paid.

Steps for the owner:
1. Open the Stripe account for the product.
2. Create the restricted key and the webhook endpoint above; put both secrets into `production`.

References: docs/deployment.md, Owner steps 7 (Payment).

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
