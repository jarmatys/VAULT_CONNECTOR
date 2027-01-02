---
change_id: ci-usage-limit-and-roadmap
title: "CI usage: a report, a weekly limit and a queued roadmap"
status: archived
roadmap_item: null
issue: 133
branch: claude/lucid-galileo-62oq82
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent

The owner sees what the CI uses and why, hears about it when a week goes over a limit, and has a queued roadmap of
savings to start when it suits them (cockpit issue #133).

## Context

- The weekly and on-demand measurement exists since 2026-11-18 (`ci-usage.yml`, `@softure-ai/ci-usage`, report in
  issue #34). It has no limit: neither the package (0.2.0) nor `@softure-ai/skills` (0.58.0) offers one.
- The measured week and its causes are in `docs/ci-usage.md`.

## Constraints

- Measurement, its workflow and the roadmap only: no other workflow changes, no roadmap item starts.
- No release, no deploy. The project stays paused.

## Notes

- Research and frame skipped: the owner set the scope; the findings are in `docs/ci-usage.md` and plan.md.
- The roadmap is queued, so its changes are in `context/backlog/roadmap-ci-usage/`.

## Done

- `docs/ci-usage.md`: the report for seven days and since 1 January, the causes and what could be saved.
- `ci-usage.yml`: the job `limit` opens an issue labelled `ci-usage-limit` for a week over 300 minutes and closes it
  once a report is within the limit; the judgement is `scripts/ci-usage-limit.ts`.
- `roadmap-ci-usage` (CU-1, CU-2), `status: waiting`.
- No owner step.
