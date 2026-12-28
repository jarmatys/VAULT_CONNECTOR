# Plan: bump-softure-skills-0-55-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.54.0 → 0.55.0 | re-run the installer; `doctor`; the pinned version in `checks.yml` and `roadmap-sync.yml`; `fetch-depth: 2` in the `context-doctor` checkout; leave `context/state.json` alone |

- `scripts/deploy/release-workflows.test.ts` reads the installed skills version, so both workflows move with the package.
  The same test gains an assertion on the checkout depth.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, `scripts/deploy/release-workflows.test.ts`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor --base origin/master`
  exits 0, and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 871/871 green, `doctor --base origin/master` OK.
