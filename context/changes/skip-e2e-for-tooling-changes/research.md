# Research: skip-e2e-for-tooling-changes

- `e2e.yml` (two jobs) and `self-host.yml` (one) start on every pull request outside `context/**`, `docs/**` and root Markdown.
  `release.yml` calls `e2e.yml` on the tag; its `deploy` job needs that call. No branch rule names a required check.
- A skills bump changes `.claude/**`, `AGENTS.md`, `package.json`, the lockfile entry (version, resolved, integrity) and
  the pins in `checks.yml` and `roadmap-sync.yml`. Neither workflow runs the app or the suites.
- The lockfile entry has an install script, which `npm ci` runs; `checks.yml` runs `npm ci` on every pull request.
- Unit tests are the files of `include` in `vitest.config.mts`. Nothing outside a test imports one (`git grep`), and a
  type error in one fails `npm run typecheck` in `checks.yml`.
- A job skipped by `if` also skips the jobs that need it, so the deciding job must run on a release too.
- No `@softure-ai/*` package offers this; the rule names this repository's own layout.
