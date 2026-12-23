---
change_id: bump-workflow-actions
title: "Every workflow runs actions/checkout v7.0.1 and actions/setup-node v7.2.0; merge checks see migrations"
status: archived
roadmap_item: null
issue: null
branch: claude/project-thread-m4l9pf
created: 2026-12-23
updated: 2026-12-23
archived_at: 2026-12-23
---

## Intent

The workflows that still ran `actions/checkout` and `actions/setup-node` v4 (Node.js 20, deprecated) move to the
current majors, pinned by full commit SHA like `roadmap-sync.yml`. `context/workflow.json` names the migrations folder,
so `wt-merge-check.py` and `wt-status.sh` see a migration that lands on master.

## Context

The change after `bump-softure-skills-0-51-1` moved only `roadmap-sync.yml` and the `context-doctor` job to
`actions/checkout` v7.0.1. The merge check of that run did not notice `src/vault/migrations/0012_seal_note_content.sql`
from PR #109, because `migrations` was `null`.

## Notes

- Research and frame skipped: a CI pin bump and one config key; the findings are in plan.md.
- No release, no deploy; `release.yml`, `backup.yml` and `backup-verify.yml` are not started by hand.
- The project stays paused; this change starts no roadmap item.
- Out of scope: `actions/upload-artifact`, `actions/download-artifact` and `actions/cache` stay on v4.

## Done

- `actions/checkout` v7.0.1 and `actions/setup-node` v7.2.0, by SHA, in `checks.yml`, `e2e.yml`, `measure.yml`,
  `self-host.yml`, `release.yml`, `backup.yml` and `backup-verify.yml`.
- `migrations` in `context/workflow.json` is `{ "dir": "src/vault/migrations", "pattern": "^[0-9]{4}_.*\\.sql$" }`.
- No owner step.
