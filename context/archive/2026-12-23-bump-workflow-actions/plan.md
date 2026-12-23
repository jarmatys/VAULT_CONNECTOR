# Plan: bump-workflow-actions

## Findings

| Action | From → to | Breaking changes that matter here |
| --- | --- | --- |
| `actions/checkout` | v4 / v4.4.0 → v7.0.1 (`3d3c42e5…`) | Node.js 24 runtime (v5); credentials kept in a separate file (v6); `pull_request_target` refuses the PR head unless `allow-unsafe-pr-checkout` (no workflow here uses `pull_request_target`); ESM (v7). None applies: no workflow pushes with the persisted token, and the jobs that need no token already set `persist-credentials: false`. |
| `actions/setup-node` | v4 / v4.4.0 → v7.2.0 (`8fccf151…`) | Node.js 24 runtime; automatic caching only with a `packageManager` field (`package.json` has none, and every job sets `cache: npm` or none explicitly); `always-auth` removed (v6.1); the dummy `NODE_AUTH_TOKEN` export removed (v7). No workflow uses `registry-url`, `always-auth` or `NODE_AUTH_TOKEN`. |

- Tags read with `git ls-remote` (both are lightweight tags on the commits pinned).
- Pull requests run `checks`, `e2e`, `self-host` and `measure` (its paths include `measure.yml`). `release.yml`,
  `backup.yml` and `backup-verify.yml` need production secrets and are not started; their steps use the same inputs as
  the jobs the pull request runs (`persist-credentials: false`, `node-version: 22`, `cache: npm`).
- `migrations` in `@softure-ai/skills` 0.51.1: `null` or `{ dir, pattern, regenerate }`. `wt-merge-check.py` flags
  incoming files under `dir` (`remerge` and the full gates); `wt-status.sh` lists added files matching `pattern`. One
  folder only: `src/vault/migrations` holds 12 of the 14 migrations; `src/jobs/migrations` and
  `src/mcp/profile/migrations` hold one each and stay outside the check. `dir: "src"` would flag every source change, so
  it is not used. `regenerate` is `null`: migrations are written by hand, no generator.

## Phases

### Phase 1: bump and config

- `.github/workflows/{checks,e2e,measure,self-host,release,backup,backup-verify}.yml`, `context/workflow.json`, this
  folder, `context/state.json`.
- Done when: typecheck, lint and the unit suite are green locally, `npx --no softure-skills doctor` exits 0, and the
  pull request's checks (checks, e2e, self-host, measure) are green.

## Progress

- [x] Phase 1: bump and config.
