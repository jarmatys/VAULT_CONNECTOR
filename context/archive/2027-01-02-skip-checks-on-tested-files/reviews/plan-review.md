# Plan review: skip-checks-on-tested-files

Verdict: approve. Three findings, all accepted into the plan.

- F1 (critical, fixed): a fork's pull request runs its own copy of the workflow and could leave a false record. Only runs
  whose head is in this repository count.
- F2 (critical, fixed): leaving all of `context/` out would skip a test that reads `context/workflow.json`.
- F3 (warning, fixed): a record written before the last check would vouch for a failed run. It is the last step, and the
  run must have ended green.
