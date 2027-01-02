# CI usage

How many GitHub Actions minutes this repository uses, what uses them, and when that becomes a finding.

## How it is measured

- `.github/workflows/ci-usage.yml` runs every Monday (06:30 UTC) and on demand: Actions → ci-usage → Run workflow, with
  the length of the period in days. It needs no secret and about two billed minutes a week.
- The report is the body of the closed issue [CI usage report](https://github.com/jarmatys/VAULT_CONNECTOR/issues/34)
  (label `ci-usage`); its comments keep every week's total, and each run's artifact keeps the JSON.
- **The limit is 300 minutes a week** (`WEEKLY_LIMIT_MINUTES` in the workflow), scaled to the period. A report over it
  opens one issue labelled `ci-usage-limit` with the heaviest jobs; the next report within it closes the issue. The run
  itself stays green. Four of the five weeks since the end of November used 49 to 274 minutes; the fifth used 495.

Minutes are billable minutes: each job rounded up to a whole minute, reruns included. The cost is the list price of
GitHub's 2-core Linux runner (0.006 USD a minute). **The real cost is 0 USD:** the repository is public, every job runs
on GitHub's `ubuntu-latest`, and no job runs on Ubicloud.

## Report of 2027-01-02

| Workflow | Job | 7 days: jobs | 7 days: minutes | Since 1 January: jobs | Since 1 January: minutes |
| --- | --- | --- | --- | --- | --- |
| checks | secrets, typecheck, lint and unit tests | 17 | 62 | 2 | 7 |
| self-host | e2e on the compose stack | 9 | 37 | 1 | 4 |
| e2e | e2e and release dry run on Workers | 8 | 30 | 1 | 3 |
| e2e | e2e on Node | 8 | 25 | 1 | 3 |
| checks | context-doctor | 17 | 17 | 2 | 2 |
| roadmap-sync | roadmap-sync | 8 | 8 | 1 | 1 |
| ci-usage | report the CI minutes | 1 | 1 | 0 | 0 |
| **Total** | | **68** | **180** | **8** | **20** |

Period: 2026-12-26 06:38 to 2027-01-02 06:38 UTC; every job on `ubuntu-latest`. List price: 1.08 USD for the seven days,
0.12 USD since 1 January; paid: 0 USD. Runs that passed or failed without starting a job (the nightly backup and its
weekly check, skipped until production is live) use no minutes.

### What uses the most, and why

- **End-to-end tests on changes that cannot affect the app: about 81 of 180 minutes.** Eight pull requests were merged;
  six only raised `@softure-ai/skills` (agent instructions, a development dependency) and one changed a single unit
  test. Each ran both e2e suites and the compose stack, 10 to 12 minutes (16 with a rerun), because the path filter
  skips only `context/`, `docs/` and the root's Markdown files, and these changes also touch `package.json`, the
  lockfile, `.claude/` or a test file.
- **The same files tested twice: about 28 minutes.** Every push to `master` repeats the typecheck, the linter and the
  unit tests. For seven of the eight merges the merged files were identical to the pull request's, already tested.
- **Frequent package bumps.** Four releases of the same package were merged on 2026-12-28, each with its own pull
  request and push (about 20 minutes a release). One bump a day to the latest version would need no CI change.
- **One rerun: 4 minutes.** The compose e2e failed once on 2026-12-28; the cause was a real bug, fixed in #130.

### What is already in order

- Every workflow started by a pull request cancels the older run of the same branch (`concurrency`).
- npm and Chromium are cached; the e2e suites do not run again on `master`; changes to documentation only skip them.
- The runner is the standard one, and the schedules are one daily backup (skipped for now) and two weekly jobs.

### What could be saved

About 85 of 180 minutes a week, in the queued roadmap
[`roadmap-ci-usage`](../context/foundation/roadmaps/roadmap-ci-usage.md). It starts only on the owner's word. It saves
runner time and waiting, not money.
