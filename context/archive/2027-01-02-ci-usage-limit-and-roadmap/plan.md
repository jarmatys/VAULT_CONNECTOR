# Plan: ci-usage-limit-and-roadmap

## Findings

- 180 minutes in seven days, 20 since 1 January, all on `ubuntu-latest`, 0 USD paid (jobs API, every attempt counted).
- Weekly totals in issue #34 since 2026-11-30: 274, 49, 103, 126, 495.
- The report's artifact `ci-usage-report` holds `ci-usage.json` (schema version 1), readable by a later job of the run.

## Phases

### Phase 1: the limit

- `scripts/ci-usage-limit.ts` with unit tests: narrow the JSON, compare with the limit scaled to the period, print the
  finding. An unreadable report fails; a week over the limit does not.
- `.github/workflows/ci-usage.yml`: the job `limit` after the report; `scripts/deploy/release-workflows.test.ts` guards it.
- Done when: the tests are green, the script judges the real report of 2026-12-28 as over the limit, and a run of the
  workflow on the branch passes both jobs.

### Phase 2: the report and the roadmap

- `docs/ci-usage.md`, `context/foundation/roadmaps/roadmap-ci-usage.md`, `context/backlog/roadmap-ci-usage/`.
- Done when: the workflow's own total agrees with the report's table and the context doctor passes.

## Progress

- [x] Phase 1: the limit. Unit tests green; the report of 2026-12-28 (495 minutes) is over the limit; run 53261904483 on the
  branch green in both jobs.
- [x] Phase 2: the report and the roadmap. The same run reports 180 minutes, as the table does; doctor OK.

## Decisions (auto)

- 300 minutes a week: above every ordinary week since the pause (49 to 274), below the busy one (495).
- A finding is an issue of its own, not a red run: the report's issue is kept closed on purpose, and a failed scheduled
  run only mails whoever last edited the schedule.
- The limit is a job here, not a package feature: this command may not touch another repository. Once
  `@softure-ai/ci-usage` offers a limit, the job and the script give way to it.
