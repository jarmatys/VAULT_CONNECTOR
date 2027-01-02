# Plan: skip-checks-on-tested-files

## Approach

A green run leaves an artifact named after the hash of every path, mode and content in its tree. On `master` the job asks
for that name first; only a clear answer skips the install, the typecheck, the linter and the unit tests.

## Phases

### Phase 1: the record and the look-up (test-after)

- `scripts/checked-files.ts` with unit tests: the name (without the two files `roadmap-sync` writes) and the look-up (not
  expired, not from a fork, a completed green run of `checks.yml`). Any error means every check runs.
- `checks.yml`: the step `files` after the secret scan, a condition on the steps after it, the record as the last step.
  The job keeps its name and always runs. Guards in `release-workflows.test.ts`.
- Done when: the gates are green and the first commit of the pull request shows CU-1 on GitHub.

## Progress

#### Automated
- [x] 1.1 Gates: typecheck, lint, unit tests green; the guard fails when a check may fail (`npm test || true`)
- [x] 1.2 The first commit of pull request #138 (71ed3ea, a unit test only) skipped the three e2e suites (runs 53269132611
  and 53269132555); `checks` ran in full (53269132563)

## Decisions (auto)

- The tree's own hash instead of the merged pull request's head commit: it needs no reasoning about merge bases and
  covers merge commits, squash merges and the sync commit alike.
- Narrower than the roadmap's "`context/` aside": only the two files `roadmap-sync` writes are left out, because the
  other files of `context/` are read by the checks.
- Only `master` looks up; a pull request always runs everything. A record counts for 30 days.
- The record and the look-up on `master` can be seen only around the merge: the merge waits for the record, and the
  closing measurement of the roadmap names the run that used it.
