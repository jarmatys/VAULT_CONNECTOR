# Plan: bump-softure-skills-0-50-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.49.0 → 0.50.0 | re-run the installer; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; regenerate `context/state.json` (schema 5); run `doctor --fix --write` |

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `AGENTS.md` (managed block), `.github/workflows/checks.yml`,
  `.github/workflows/roadmap-sync.yml`, `context/state.json`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0, and the pull
  request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 861/861 green, `npx softure-skills doctor --fix --write`
  0 edits, `npx softure-skills doctor` OK.

## Decisions (auto)

- The optional rewrite to `owner step (after release)` is not applied: the steps that follow the first release (VL-13,
  VL-15, VL-16) are items of the later roadmap with VL-14 as their prerequisite, so the order is already recorded.
- `autonomy.reports.every` stays 60: the order does not ask to change it.
