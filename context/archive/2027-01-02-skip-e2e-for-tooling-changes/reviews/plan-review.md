# Plan review: skip-e2e-for-tooling-changes

Verdict: approve. Two findings, both accepted into the plan.

- F1 (critical, fixed): a rule read from the pull request could be widened by that pull request. The base's copy decides.
- F2 (warning, fixed): a skipped deciding job could skip the release's `deploy`. The job always runs; only its steps
  depend on the event.
