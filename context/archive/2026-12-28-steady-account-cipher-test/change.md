---
change_id: steady-account-cipher-test
title: "The account cipher test never fails by chance"
status: archived
roadmap_item: null
branch: claude/project-thread-gns8bu
created: 2026-12-28
updated: 2026-12-28
archived_at: 2026-12-28
---

## Intent

`src/vault/content/account-cipher.test.ts` ("seals text for one field and opens it only there") passes on every run while
the cipher is right, and still fails when sealed text leaks the plain text.

## Context

Line 44 asserts `expect(sealed).not.toContain("Za")`. The sealed value is random base64url, so those two letters turn up by
chance: 1.8% of 200,000 random values of the same length held them. It failed once in the pre-push hook of
`bump-softure-skills-0-53-0` (no CI run) and had passed in the full run minutes before. The cipher itself is not at fault.

## Constraints

- Test only; the cipher and its format do not change.
- Do not drop the leak check: compare the decoded bytes with the whole plain text, too long to appear by chance.

## Notes

- Found while carrying cockpit issue #118; kept out of that change, which only bumps a package.
- Research and frame skipped: one assertion in one test; the findings are in plan.md.
- No release, no deploy; the project stays paused, and this change starts no roadmap item.

## Done

- The test checks that neither the sealed text nor its decoded payload holds the whole plain text; the two-letter check
  that failed by chance is gone.
- `src/vault/content/account-cipher.ts` is unchanged.
- No owner step.
