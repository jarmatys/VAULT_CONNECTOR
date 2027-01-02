# Research: skip-checks-on-tested-files

- A pull request's run checks out its merge commit with `master`; a merge that finds the same `master` produces the same
  tree. After the merge `checks.yml` starts on the push, and `roadmap-sync` may add a commit and start it again on that one
  (the same concurrency group, so the second cancels the first).
- `roadmap-sync` writes `context/state.json` and `context/foundation/roadmap.md` only, so its commit differs from the
  tested tree in those files. No unit test reads them; ESLint ignores `context/`. The language gate reads the roadmap,
  whose new lines come from a `change.md` the pull request's run has checked.
- Other files under `context/` do matter to the checks: a unit test reads `context/workflow.json`, and the language gate
  reads every tracked file.
- A run's API record names the pull request's head, not the merge commit it tested, so the tested tree cannot be read back
  from it. The Actions cache of a pull request is not visible to `master`. Artifacts are visible in the whole repository
  and can be found by name; the record names the run and the repository its head came from.
- No `@softure-ai/*` package offers this.
