# Plan: bump-softure-skills-0-46-0

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| skills | 0.45.2 → 0.46.0 | re-run the installer; move the pins in `checks.yml` (`context-doctor`) and `roadmap-sync.yml`; `worktree.syncPush` left unset, so it reads as the default `"token"`, and the existing sync workflow is the one the installer prints for `"token"` |

## Phases

### Phase 1: bump

- `package.json`, `package-lock.json`, `.claude/`, `.github/workflows/checks.yml`, `.github/workflows/roadmap-sync.yml`,
  this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0 (no
  `roadmap-sync-push`), and the pull request's checks are green.

## Progress

- [x] Phase 1: bump. Locally: typecheck 0, lint 0, unit suite 736/736 green, `npx softure-skills doctor` OK.

## Decisions (auto)

- `worktree.syncPush` is not written to `context/workflow.json`: the default is `"token"`, which is what the owner asked
  for, and an unset key keeps the config minimal.
