# Plan: bump-softure-skills-0-50-1

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.50.0 → 0.50.1 | re-run the installer; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; nothing else |

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0, and the pull
  request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 861/861 green, `npx softure-skills doctor --fix --write`
  0 edits, `npx softure-skills doctor` OK.
