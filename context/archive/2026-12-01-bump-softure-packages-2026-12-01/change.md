---
change_id: bump-softure-packages-2026-12-01
title: "Every SOFTURE package and pin is on its newest published version"
status: archived
roadmap_item: null
issue: null
branch: claude/bump-softure-2026-12-01
created: 2026-12-01
updated: 2026-12-01
archived_at: 2026-12-01
---

## Intent

Every `@softure-ai/*` dependency and every SOFTURE pin is on the newest published version, `@softure-ai/skills`
included, following the package-update routine (`node_modules/@softure-ai/skills/routines/package-updates.md`).

## Context

Nightly run of 2026-12-01. Behind the newest release: auth 0.2.24 (0.2.25), billing 0.11.4 (0.12.0), seo 0.2.3
(0.2.4), theme-notion 0.42.0 (0.43.0), skills 0.41.2 (0.42.1), testing 0.6.0 (0.6.2). Every other package and the
deploy pins (0.7.10) are current. Nothing is held (`routines.packageUpdates` is absent). The dependency audit
(`npx softure-skills doctor --audit`, new in skills 0.42.1) finds no high or critical advisory (3 moderate).

## Notes

- Research and frame skipped: a dependency bump; the findings (each CHANGELOG's "Migrate" lines) are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
- Archived 2026-12-01: six SOFTURE packages on their newest version, the skills pin moved, a page-check guard added.

## Done

- `package.json` and the lockfile on auth 0.2.25, billing 0.12.0, seo 0.2.4, theme-notion 0.43.0, skills 0.42.1 and
  testing 0.6.2; the `context-doctor` job's skills pin on 0.42.1; skills' installer output refreshed.
- `src/app/pages-check.test.ts`: every panel and admin page checks the session or the role itself
  (`findUncheckedPages`, auth 0.2.25).
- No owner step and no held package.
