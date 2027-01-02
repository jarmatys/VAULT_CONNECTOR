# Plan: bump-softure-skills-0-59-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.58.0 → 0.59.0 | re-run the installer; the printed `ci-usage.yml`; `ciUsage.monthMinutes`; the pinned version in `checks.yml` and `roadmap-sync.yml` |

- The report reads the runs with `GITHUB_TOKEN`; no third-party runner is used, so `ciUsage.rates` stays empty.
- `context/foundation/roadmaps/` holds only `roadmap-later.md`, which needs no estimate.
- The roadmap `ci-usage` closed while this change was in review; no roadmap is active.
- With `cloudState: "action"` a branch never commits `context/state.json`: `roadmap-sync` writes it on `master`.

## Phases

### Phase 1: bump and report

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, the three workflows,
  `context/workflow.json`, `scripts/deploy/release-workflows.test.ts`, `docs/ci-usage.md`, this folder; the own limit
  script and its test removed.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor --base origin/master`
  exits 0, `ci-usage` prints a report for this repository, and the pull request's checks are green.
- After the merge: one run of `ci-usage` by hand on `master`, its report read.

## Decisions (auto)

- 900 minutes a month, not the default 2000: it keeps the limit of 200 minutes a week that closed the roadmap `ci-usage`
  (#141, merged while this change was in review).
- The own limit job and script are removed instead of kept beside the package's: two limits would report the same week twice.

## Progress

- [x] Phase 1: bump and report. Locally: typecheck 0, lint 0, unit suite 910 passed, `doctor --base origin/master` OK;
  `softure-skills ci-usage` printed this repository's report.
