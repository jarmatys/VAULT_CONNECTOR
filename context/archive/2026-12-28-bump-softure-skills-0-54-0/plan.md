# Plan: bump-softure-skills-0-54-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.53.0 → 0.54.0 | re-run the installer; `doctor`; the pinned version in `checks.yml` and `roadmap-sync.yml`; leave `context/state.json` alone |

- `scripts/deploy/release-workflows.test.ts` reads the installed skills version, so both workflows move with the package.
- In a pull-request run the doctor compares with the base branch by itself, and reads the merge commit's parent, so the
  shallow checkout of `context-doctor` needs no change.
- The doctor's one note, `ci-npx-install-scripts` in `release.yml`, predates this change.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor --base origin/master`
  exits 0, and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 871/871 green, `doctor --base origin/master` OK.
