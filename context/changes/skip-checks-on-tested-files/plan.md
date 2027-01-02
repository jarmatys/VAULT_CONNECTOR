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
- Done when: the gates are green; on GitHub the pull request runs every check and leaves the record; the push to `master`
  after the merge skips the three checks, scans for secrets and runs `context-doctor`.

## Progress

#### Automated
- [ ] 1.1 Gates: typecheck, lint, unit tests
- [ ] 1.2 The first commit of the pull request, a unit test only, skips the e2e suites (CU-1 on GitHub)
- [ ] 1.3 The pull request runs every check and leaves the record

## Decisions (auto)

- The tree's own hash instead of the merged pull request's head commit: it needs no reasoning about merge bases and
  covers merge commits, squash merges and the sync commit alike.
- Narrower than the roadmap's "`context/` aside": only the two files `roadmap-sync` writes are left out, because the
  other files of `context/` are read by the checks.
- Only `master` looks up; a pull request always runs everything. A record counts for 30 days.
- The look-up on `master` can be seen only after the merge; the closing measurement of the roadmap records that run.
