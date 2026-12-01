# Plan: bump-softure-skills-0-43-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.42.1 → 0.43.0 | re-run the installer; move the `context-doctor` pin in `checks.yml` (guard `scripts/deploy/release-workflows.test.ts`); regenerate `context/state.json` (doctor fails `state-stale` on schema 2, expects 3) |

The doctor also notes `owner-entry-incomplete` for the archived roadmap `2026-11-18-roadmap.md`. It is a note, not a
failure, on a closed roadmap; left as it is.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `AGENTS.md`, `.github/workflows/checks.yml`, `context/state.json`,
  this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0, and the pull
  request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 709/709 green, `npx softure-skills doctor` OK after
  `npx softure-skills state`.

## Decisions (auto)

- The `owner-entry-incomplete` note on the archived 2026-11-18 roadmap is not fixed here: it is outside the owner's
  order and is not a failure.
