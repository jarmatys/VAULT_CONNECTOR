# Plan: bump-softure-skills-0-58-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.57.0 → 0.58.0 | re-run the installer; `doctor --fix --write`; check for rows wrongly marked `done` from a bare `done_code`; the pinned version in `checks.yml` and `roadmap-sync.yml` |

- `scripts/deploy/release-workflows.test.ts` reads the installed skills version, so both workflows move with the package.
- `roadmaps/roadmap-later.md` holds 18 open rows, so it is not an empty queued roadmap and stays.
- With `cloudState: "action"` a branch never commits `context/state.json`: `roadmap-sync` writes it on `master`.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, the managed block of `AGENTS.md`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor --base origin/master`
  exits 0, and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 873/873 green, `doctor --base origin/master` OK.
