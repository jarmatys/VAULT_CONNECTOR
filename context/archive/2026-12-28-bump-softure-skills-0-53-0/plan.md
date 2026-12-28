# Plan: bump-softure-skills-0-53-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.52.0 → 0.53.0 | re-run the installer (Performance block in `AGENTS.md`); `state`; `doctor`; the pinned version in `checks.yml` and `roadmap-sync.yml` |

- `scripts/deploy/release-workflows.test.ts` reads the installed skills version, so both workflows move with the package.
- `context/state.json` held no HTML comments, so `softure-skills state` rewrites it without a difference.
- The doctor's one note, `ci-npx-install-scripts` in `release.yml`, predates this change: it points at a comment.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor` exits 0, and the
  pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 871/871 green, `npx --no softure-skills doctor` OK.
