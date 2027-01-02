# Plan review: ci-usage-limit-and-roadmap

Verdict: approve. Two phases inside the scope of issue #133.

- F1 (warning, accepted): a period other than seven days would be judged against a weekly number. The limit scales with
  the period.
- F2 (warning, accepted): a report that cannot be read must not pass as within the limit. The script throws and the job
  fails.
