# Plan review: index-follow-up-behind-running-step

Verdict: approved (auto).

- The cause is tied to evidence in the failed run's log (overlapping steps, conflict gaps in job ids, no failed job).
- The fix removes the window instead of widening the test's wait.
- The bump spans five package versions; their changelogs need no VC change; the new migration is applied by `migrate`.
- Tests reproduce the lost enqueue directly (a claimed running job), red without the option.
