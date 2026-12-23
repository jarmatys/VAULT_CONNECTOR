---
change_id: bump-softure-packages-2026-12-23
title: "Every SOFTURE package and pin is on its newest published version"
status: impl_reviewed
roadmap_item: null
issue: null
branch: claude/bump-softure-2026-12-23
created: 2026-12-23
updated: 2026-12-23
---

## Intent

Every `@softure-ai/*` dependency and every SOFTURE pin is on the newest published version, following the
package-update routine (`node_modules/@softure-ai/skills/routines/package-updates.md`), and the dependency audit finds
no high or critical advisory.

## Context

The nightly package-update task is off while the project is paused; the owner asked for this one bump in the project
chat on 2026-12-23. Behind the newest release: 18 packages (analytics, backup, billing, db, files, jobs, llm, mailing,
mcp-access, observability, ops, security, seo, theme-notion, ui, waitlist, config, testing) and the deploy pins
(0.7.10, newest 0.7.25). Skills 0.50.1 and the ci-usage pin are current. Nothing is held (`routines.packageUpdates`
is absent). `npx softure-skills doctor --audit` found 5 high advisories (domutils, css-select, node-html-parser,
node-html-markdown, all transitive).

## Notes

- Research and frame skipped: a dependency bump; the findings (each CHANGELOG's "Migrate" lines) are in plan.md.
- No release, no deploy: this rides the next release the owner orders.
