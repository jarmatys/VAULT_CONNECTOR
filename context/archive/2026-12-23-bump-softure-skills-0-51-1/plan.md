# Plan: bump-softure-skills-0-51-1

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.51.0 → 0.51.1 | re-run the installer; `doctor`; move the skills and `actions/checkout` pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml` |

- The commit in the issue is the one the `v7.0.1` tag of `actions/checkout` points to (`git ls-remote`), and the one
  the installed package prints.
- `scripts/deploy/release-workflows.test.ts` requires both workflows to name the installed skills version.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/softure-skills.json`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor` exits 0, and the
  pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 861/861 green, `npx --no softure-skills doctor` OK.
