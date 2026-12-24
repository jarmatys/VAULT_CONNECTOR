# Plan: bump-softure-skills-0-52-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.51.1 → 0.52.0 | re-run the installer; `doctor`; the `--ignore-scripts` form in `checks.yml` (`context-doctor`) and `roadmap-sync.yml` |

- `scripts/deploy/release-workflows.test.ts` requires both workflows to name the installed skills version, and allows
  only known forms of `npx`: it learns the `--ignore-scripts` flag and still requires the scoped package name.
- The doctor reports no `archive-handoff-missing`. Its one note, `ci-npx-install-scripts` in `release.yml`, points at a
  comment that shows the operator a command; CI does not run it.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, `scripts/deploy/release-workflows.test.ts`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor` exits 0, and the
  pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 871/871 green, `npx --no softure-skills doctor` OK.
