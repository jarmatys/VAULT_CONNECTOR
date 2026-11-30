# Plan review: quality-security-review-2026-11-30

- Every finding in research.md maps to a phase step; phases own disjoint files (vault/jobs; mcp/reviewer/scripts/root
  settings; app/components/lib/docs/messages), so they can run side by side. OK.
- Bugs Q1-Q4 and R1 start with a failing test. OK.
- Q3 must not loop: deleting the row and resetting the cursor makes the next sync copy the note again once. OK.
- Q4 keeps the rule "no folder shared until picked": the lock serialises the pick save against the source change. OK.
- No migration, no dependency change, no shared-package edit. OK.

Verdict: proceed.
