---
change_id: owner-sets-up-mail-sending
title: "The product sends mail from its own domain"
status: backlog
roadmap_item: VL-4
branch: null
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Intent
A mail sending domain is verified with the provider and `RESEND_API_KEY` (sending access to that domain only), `MAIL_FROM` and `MAILING_UNSUBSCRIBE_SECRET` are in the `production` environment.

## Context
From the owner queue entry `oq-97ed1487cc` (VC-2, VC-5) of `archive/2026-11-18-roadmap.md` → Before the next release, put off by the owner on 2026-12-01. The project is paused (owner, 2026-12-01); this entry waits until the owner picks it up.
Why it matters: the waitlist, sign-in and account mail need a sender; the Worker refuses to start without these values.

Steps for the owner:
1. Verify the sending domain with the mail provider.
2. Create a key with sending access to that domain only: `RESEND_API_KEY`.
3. Set `MAIL_FROM` (e.g. `VaultConnector <hello@…>`) and `MAILING_UNSUBSCRIBE_SECRET` (`openssl rand -hex 32`).

References: docs/deployment.md, Values.

## Constraints
- Never commit a secret, an account id, an address or a server IP: values live in GitHub environments and variables.
- No deploy and no paid call without the owner's explicit word.

## Notes
- Mode: owner. When the owner says the step is done, an agent verifies what it can reach (the release's dry run,
  the panel, `/api/health`) and closes the item.
