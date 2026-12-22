---
change_id: github-link-with-an-installed-app
title: "A GitHub vault connects when the App is already installed"
status: archived
roadmap_item: null
issue: 94
branch: claude/lucid-galileo-dlicl2
created: 2026-12-22
updated: 2026-12-22
archived_at: 2026-12-22
---

## Intent

A person who reconnects, corrects the choice of repositories or waited for an owner's approval gets connected without uninstalling the App first.

## Context

Important finding of the sixth review round in issue #94. GitHub returns the link's state only after a new installation, and returns at all after a change only with "Redirect on update" ticked. A return without a state was refused with "start again", which led to the same page. A second important finding: the source screen's own check still took a rate limit for a lost permission.

## Notes

- Research and frame skipped: the finding was verified against the code by the review in issue #94.
- No release, no deploy.

## Done

- A return without a state continues the link the account itself started in the last ten minutes, under a new state.
- Both guides name the setting, and three messages say what to do when GitHub does not come back.
- The source screen's check waits out a rate limit like the sync does.
- A finished GitHub link asks for a sync at once, as the other sources do.
