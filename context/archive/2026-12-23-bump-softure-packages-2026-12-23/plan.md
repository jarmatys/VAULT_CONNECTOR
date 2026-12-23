# Plan: bump-softure-packages-2026-12-23

## Findings

| Package | From → to | Migrate |
| --- | --- | --- |
| analytics | 0.3.6 → 0.4.1 | nothing |
| backup | 0.1.3 → 0.1.5 | nothing in the app; the `backup-cli-version` pin in `backup.yml` moves with the lockfile (guard `scripts/deploy/release-workflows.test.ts`) |
| billing | 0.12.0 → 0.13.0 | migration `0014` (`billing.sales_events`), applied by `softure migrate` like every module migration; the feed is optional and not mounted |
| db | 0.1.17 → 0.1.19 | optional `createTemplateSetup`; PGlite 0.6 admitted; nothing |
| files | 0.6.1 → 0.14.4 | migration `0003` (`tier`); every other step is opt-in; nothing |
| jobs | 0.1.15 → 0.1.22 | migration `0012` (pacing tables); nothing else |
| llm | 0.4.0 → 0.4.2 | nothing |
| mailing | 0.3.0 → 0.3.2 | migrations `0007`–`0009` (deliverability, outreach); the features are opt-in; nothing |
| mcp-access | 0.7.11 → 0.7.14 | nothing |
| observability | 0.8.8 → 0.8.20 | nothing; query parts leave span names and URL attributes (the reason for this bump) |
| ops | 0.2.6 → 0.2.7 | only for `existing-database.sql` without `public`; the app does not use it |
| security | 0.2.15 → 0.2.18 | CSP helpers are opt-in; nothing |
| seo | 0.2.5 → 0.2.11 | nothing |
| theme-notion | 0.43.0 → 0.64.1 | every entry "Migrate: nothing" or opt-in |
| ui | 0.3.11 → 0.3.13 | nothing |
| waitlist | 0.5.5 → 0.6.0 | `unsubscribeLinkOnSuccess` deprecated; the app never set it; nothing |
| config | 0.1.7 → 0.3.0 | the `shown-locators` lint rule; `npm run lint` stays green |
| testing | 0.6.2 → 0.9.0 | hydration and server-action settling in fixtures; the e2e jobs of the pull request prove it |
| deploy pins | 0.7.10 → 0.7.25 | action and workflow pins to `ceec3b9274474c1c1daac072e5f232ad5f9fe82c` (`git ls-remote ... 'refs/tags/deploy@0.7.25^{}'`), the CLI version in workflows, `context/workflow.json` and docs. The inputs of `deploy-cloudflare`, `backup-cloudflare`, `deploy-cut-release.yml` and `deploy-report.yml` are unchanged between the two commits. `deploy.sh` regeneration does not apply (Cloudflare host) |
| advisories | 5 high | gone with the bumps: node-html-parser and node-html-markdown leave the tree, domutils 3.2.2 → 4.1.2, css-select 5.2.2 → 7.0.0; `npm audit` 0 |

## Phases

### Phase 1: versions and pins

- `package.json`, `package-lock.json`, `.github/workflows/{release,auto-release,e2e,backup}.yml`,
  `scripts/deploy/release-workflows.test.ts`, `context/workflow.json`, `docs/deployment.md`,
  `docs/planning-context.md`, this folder.
- Done when: typecheck, lint and the unit suite are green locally, `npx softure-skills doctor --audit` reports no
  high or critical advisory, and the pull request's checks (e2e and the self-hosted stack included) are green.

## Progress

- [x] Phase 1: bump — cca2650. Locally: typecheck 0, lint 0, unit suite 861/861 after the backup pin moved. Red/green: the
  release-workflows guard failed on `backup-cli-version: 0.1.3` against backup 0.1.5 in the lockfile, passed after
  the pin moved. `doctor --audit`: no high or critical advisory.

## Decisions (auto)

- Optional `init --force` refreshes in deploy 0.7.15–0.7.16 (image digests, SHA-pinned third-party actions in
  generated Cloudflare workflows) are not taken here: they change no behaviour, and the bump only moves versions.
