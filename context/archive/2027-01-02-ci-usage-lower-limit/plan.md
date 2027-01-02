# Plan: ci-usage-lower-limit

One phase: measure with `ci-usage`, judge every run of the measured week again with the two rules on `master`, write both
into `docs/ci-usage.md`, lower the limit, close the roadmap. Done when the gates and the context doctor are green and the
recalculation's "before" equals the workflow's own total.

## Progress

- [x] Phase 1: the recalculation's "before" is 205 minutes, as run 53267204898 reports; "after" is 127. Limit 200.

## Decisions (auto)

- 200 minutes: well above the 127 of an ordinary busy week now, and below the 205 and 274 of the busier weeks before. The
  week of 495 minutes would still be a finding at 38% less.
- "After" is a recalculation because no week has passed yet; the weekly workflow measures the real one by itself.
