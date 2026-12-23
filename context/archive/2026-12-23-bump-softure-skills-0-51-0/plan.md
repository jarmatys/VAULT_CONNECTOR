# Plan: bump-softure-skills-0-51-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.50.1 → 0.51.0 | re-run the installer; `state`; `doctor`; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; pin `actions/checkout` in `context-doctor` |

- `migrations` in `context/workflow.json` is already `null`, a valid shape.
- `roadmap-sync.yml` already pins `actions/checkout` to v4.4.0 by commit; only `context-doctor` still uses `@v4`.
- No project document or script calls a bare `npx softure-skills`: the hits are the managed block in `AGENTS.md` and
  `.claude/skills/` (both written by the installer) and archived changes, which stay as history.

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `AGENTS.md` (managed block), `.claude/`, `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor` exits 0, and the
  pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 861/861 green, `npx --no softure-skills doctor` OK.
