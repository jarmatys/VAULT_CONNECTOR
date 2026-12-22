---
change_id: calls-to-github-and-mail-name-the-client
title: "Calls to GitHub and to the mail provider name the client"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

The hosted version connects a GitHub vault, syncs it and sends mail as the self-hosted one does.

## Context

Important finding of the seventh review round in issue #94. GitHub and Resend document that they answer 403 to a request without a `User-Agent`. Node adds one, the Workers runtime does not, so only the hosted version would have failed.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- Every GitHub call of the vault source and every mail carries a `User-Agent`.
- Both fake GitHubs refuse an API request without one, so the Workers e2e suite covers it.
- Guides: the lifecycle command's options, no refund permission for the Stripe key, "Redirect on update" in every setup reference, database dumps ignored by git and by the image build.
