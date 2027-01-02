---
change_id: ci-usage-lower-limit
title: "CI usage after the savings: the report, a lower weekly limit and a closed roadmap"
status: archived
roadmap_item: null
issue: 135
branch: claude/lucid-galileo-odwrmd
created: 2027-01-02
updated: 2027-01-02
archived_at: 2027-01-02
---

## Intent

The owner sees what CU-1 and CU-2 saved, hears about a week that goes back to the old level, and has the roadmap
`ci-usage` closed (cockpit issue #135, point 4).

## Constraints

- The limit, the report and the roadmap only. No release, no deploy.

## Notes

- Research and frame skipped: the numbers come from the `ci-usage` runs 53267204898 and 53270497015; the findings are in
  `docs/ci-usage.md`.

## Done

- `WEEKLY_LIMIT_MINUTES` 200 instead of 300; `docs/ci-usage.md` with the week before and after.
- The roadmap is in `context/foundation/archive/2027-01-02-roadmap.md`.
- No owner step.
