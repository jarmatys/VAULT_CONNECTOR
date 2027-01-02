# Plan: skip-e2e-for-tooling-changes

## Approach

A tested script compares the pull request's merge commit with its first parent. A short job `scope` in each of the two
workflows runs it, and the suites skip only when it answers `needed=false`.

## Phases

### Phase 1: the rule and the workflows (test-after)

- `scripts/e2e-scope.ts` with unit tests: an allow list (documentation, `.claude/`, unit tests) and three compared files
  (`package.json`, `package-lock.json`, workflows), equal once the `@softure-ai/skills` version is left out. Anything
  else, an empty diff and anything unreadable need the suites.
- `.github/actions/e2e-scope/action.yml`: runs the base branch's copy of the rule.
- `e2e.yml`, `self-host.yml`: the job `scope`; the suites get `needs` and `if`. Guards in `release-workflows.test.ts`.
- Done when: the gates are green; the rule, replayed on the merges of the measured week, skips the tooling and test
  changes and runs for the app change. The merge waits for every suite of this pull request.

## Progress

#### Automated
- [x] 1.1 Gates: typecheck, lint, unit tests (green in the commit and push hooks)
- [x] 1.2 Replay on the merges since 2026-12-23: the bumps to 0.53, 0.54, 0.56, 0.57 and 0.58 (#119, #121, #127, #129, #132) and #117 (documentation) and #124 (a unit test) skip;
  #130 (app) and #134, #123, #114, #112, #111, #109, #108 (a workflow or configuration changed) run

## Decisions (auto)

- One deciding job in each workflow, not one workflow for both: joining them would change the workflow the release
  calls, which cannot be tried without a release, to save about eight free minutes a week.
- The base branch's copy of the rule decides, so a pull request cannot widen the rule for itself.
- On a release and a run by hand the job runs without an answer instead of being skipped, so the release's `deploy` has
  no skipped job among those it needs.
- A change to a comment in a workflow still runs the suites: the rule compares text, it does not judge it.
- The skip itself needs the rule on `master`, so CU-2 proves it on GitHub: the first commit of its pull request changes a
  unit test only.
