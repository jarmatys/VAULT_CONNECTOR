# Plan: bump-softure-packages-2026-12-01

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| auth | 0.2.24 → 0.2.25 | nothing required; new `findUncheckedPages` in `/testing` proves every private page checks the session itself. Adopted as a guard test: every panel page already calls `requireUser`, the package pages (`PaymentPage`, `BillingAdminPage`, `ChangePasswordPage`, `JobsPage`, `AlertsPage`) check inside (read in their `dist`) |
| billing | 0.11.4 → 0.12.0 | `createTestEntitlement` also takes ISO strings; additive, nothing |
| seo | 0.2.3 → 0.2.4 | static-site helpers; additive, nothing |
| theme-notion | 0.42.0 → 0.43.0 | `touch-compact` sizes; the app has no `size="touch" className="md:h-7"` override to drop, nothing |
| skills | 0.41.2 → 0.42.1 | installer re-run (`.claude/skills/`, the managed block); the `context-doctor` job's pin in `checks.yml` moves with it (guard `scripts/deploy/release-workflows.test.ts`); new nightly `doctor --audit` |
| testing | 0.6.0 → 0.6.2 | `submitLogin` waits for the whole login response; nothing |

## Phases

### Phase 1: versions and the page guard

- `package.json`, `package-lock.json`, `.claude/`, `AGENTS.md`, `.github/workflows/checks.yml`,
  `src/app/pages-check.test.ts`, this folder.
- Test: `src/app/pages-check.test.ts`, seen red with `requireUser` taken out of the status page.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0, and the pull
  request's checks are green.

## Progress

- [x] Phase 1: bump — ec1ed33. Locally: typecheck 0, lint 0, unit suite green, `npx softure-skills doctor` OK,
  `doctor --audit` no high or critical. Red/green: with `requireUser` replaced in `panel/status/page.tsx`, both
  tests of `pages-check.test.ts` fail naming `/panel/status`; restored, both pass. The release-workflows guard went
  red on the old `skills@0.41.2` pin in `checks.yml` until it moved to 0.42.1.

## Decisions (auto)

- `findUncheckedPages` adopted as a guard test, though the changelog requires nothing: the panel layout checks the
  session too, and the README asks such an app to prove every page checks itself.
