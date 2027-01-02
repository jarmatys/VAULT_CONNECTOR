# CI usage

How many GitHub Actions minutes this repository uses, what uses them, and when that becomes a finding.

## How it is measured

- `.github/workflows/ci-usage.yml` runs every Monday (06:17 UTC) and on demand: Actions → ci-usage → Run workflow. It
  runs `softure-skills ci-usage` of `@softure-ai/skills`, needs no secret and about one billed minute a week.
- The report is the summary of the run: the last seven days and the month so far, by workflow, job and runner, with the
  likely causes. On a machine with `gh` signed in, `npx --no softure-skills ci-usage` prints the same. Until 2027-01-02
  the weekly reports were kept in the closed issue [CI usage report](https://github.com/jarmatys/VAULT_CONNECTOR/issues/34).
- **The limit is 900 minutes a month** (`ciUsage.monthMinutes` in `context/workflow.json`), about 200 a week. When the
  month so far, or the month at the pace of the last seven days, passes it, the run is red and the issue "CI usage above
  threshold" opens; the next report within the limit closes it.

Minutes are billable minutes: each job rounded up to a whole minute, reruns included. The cost is the list price of
GitHub's 2-core Linux runner (0.006 USD a minute). **The real cost is 0 USD:** the repository is public, every job runs
on GitHub's `ubuntu-latest`, and no job runs on Ubicloud.

## Before and after the savings of 2027-01-02

The same week, 2026-12-26 07:37 to 2027-01-02 07:37 UTC (run
[53267204898](https://github.com/jarmatys/VAULT_CONNECTOR/actions/runs/53267204898)). "Before" is measured. "After" is
calculated: every run of that week judged again by the two rules now on `master`.

| Workflow | Job | Before: minutes | After: minutes |
| --- | --- | --- | --- |
| checks | secrets, typecheck, lint and unit tests | 70 | 45 |
| self-host | e2e on the compose stack | 41 | 12 |
| e2e | e2e and release dry run on Workers | 34 | 11 |
| e2e | e2e on Node | 28 | 9 |
| checks | context-doctor | 20 | 20 |
| e2e, self-host | decide on the suites (new) | 0 | 18 |
| roadmap-sync | roadmap-sync | 9 | 9 |
| ci-usage | both jobs | 3 | 3 |
| **Total** | | **205** | **127** |

**78 minutes a week less (38%).** The real cost stays 0 USD.

The closing run of the same workflow (53270497015, 2027-01-02 08:11 UTC) reports 275 minutes: its seven days hold almost
only runs from before the change, and the work on the savings itself. The first weekly report made only of days after the
change is the one of 2027-01-11. The report of 2027-01-04 still holds the older days and may go over the new limit.

## What changed

- **A pull request that cannot affect the app skips the e2e suites** (`scripts/e2e-scope.ts`, pull request #137):
  documentation, agent tooling and unit tests only. Anything else, and anything unclear, runs them. Seen on GitHub: the
  first commit of pull request #138, a unit test only, skipped all three.
- **`master` does not repeat checks on files that passed them** (`scripts/checked-files.ts`, pull request #138). Seen on
  GitHub: run 53270375197 skipped the typecheck, the linter and the unit tests and took 27 seconds.

## What is still checked, and when

| Check | Every pull request | Every push to `master` | Before a deploy |
| --- | --- | --- | --- |
| Secret scan, `context-doctor` | always | always | — |
| Typecheck, linter, unit tests | always | unless the same files passed them | — |
| E2e on Node and Workers, release dry run | when it can affect the app | — | always, on the tag |
| E2e on the compose stack | when it can affect the app | — | — |

The last column is as it was before the savings: `release.yml` runs `e2e.yml` on the tag before the deploy job.

## What is left

- Package bumps: each release of `@softure-ai/skills` is a pull request of its own (about 9 minutes now, about 20 before).
  One bump a day to the latest version would need no CI change.
- Every workflow started by a pull request cancels the older run of the same branch; npm and Chromium are cached; the
  runner is the standard one. Nothing else in the report stands out.
