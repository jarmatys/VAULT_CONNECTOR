# Plan: bump-softure-skills-0-47-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.46.0 → 0.47.0 | re-run the installer; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; run the doctor and rename any open change it flags as `change-id-reused` |

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `.github/workflows/checks.yml`, `.github/workflows/roadmap-sync.yml`,
  this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0 (no
  `change-id-reused`), and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 736/736 green, `npx softure-skills doctor` OK.

## Decisions (auto)

- No change id renamed: the doctor reports no `change-id-reused`, and `context/changes/` holds no open change.
