# Plan: bump-softure-skills-0-48-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.47.0 → 0.48.0 | re-run the installer; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; run `doctor --fix --write`, settle any `carried-target-settled` row, archive a queued roadmap left without open rows |

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `.github/workflows/checks.yml`, `.github/workflows/roadmap-sync.yml`,
  this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0 (no
  `carried-target-settled`, no `queued-roadmap-done`), and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 736/736 green, `npx softure-skills doctor --fix --write`
  0 edits, `npx softure-skills doctor` OK.

## Decisions (auto)

- No roadmap row edited and no roadmap archived: no `carried` row exists in `context/foundation/`, and the doctor
  reports neither `carried-target-settled` nor `queued-roadmap-done`.
