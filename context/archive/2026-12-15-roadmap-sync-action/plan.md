# Plan: roadmap-sync-action

## Findings

| What | From → to | Migrate |
| --- | --- | --- |
| `@softure-ai/skills` | 0.43.0 → 0.45.2 | re-run the installer; move the `context-doctor` pin in `checks.yml` (guarded by `scripts/deploy/release-workflows.test.ts`) |
| `worktree.cloudState` | `"branch"` → `"action"` | add the workflow the installer prints as `.github/workflows/roadmap-sync.yml` |
| `context/state.json` | schema 3 → 4 | left to the `roadmap-sync` workflow: its first run on master regenerates it (the doctor prints only a note on the branch) |

## Phases

### Phase 1: roadmap-sync

- `package.json`, `package-lock.json`, `.claude/`, `AGENTS.md`, `context/workflow.json`,
  `.github/workflows/checks.yml`, `.github/workflows/roadmap-sync.yml`, `scripts/deploy/release-workflows.test.ts`,
  this folder.
- A guard test: `cloudState` is `action`, `roadmap-sync.yml` runs on push to master only, with concurrency
  `roadmap-sync`, `contents: write` and `actions: write`, the installed skills version, and dispatches `checks.yml`.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor` exits 0, the pull
  request's checks are green, and after the merge a `github-actions[bot]` sync commit lands on master with a green
  `context-doctor`.

## Progress

- [x] Phase 1: roadmap-sync. Locally: typecheck, lint and the unit suite green, the guard test 18/18,
  `npx softure-skills doctor` OK (note `state-stale`, settled by the workflow after the merge).

## Decisions (auto)

- `context/state.json` is not regenerated on the branch: in `action` mode only the workflow writes it, and its first
  run is the first evidence the workflow works.
- Master is not protected, so the bot's push needs no bypass; the missing protection of master is outside this order.
- Verification on two real item merges (issue step 6) waits for the next roadmap items: the project is paused and
  the later roadmap has no item in flight. Issue #81 stays open until then.
