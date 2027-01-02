---
project: "VaultConnector"
roadmap: ci-usage
version: 1
status: ready
prd_version: 4
created: 2027-01-02
updated: 2027-01-02
---

# Roadmap ci-usage: fewer CI minutes for the same safety

> Run-wide orders, read by orchestrators (not parsed):
> - **Started by the owner** (cockpit issue #135, 2027-01-02): the whole roadmap, item by item. The word covers this
>   roadmap only; the rest of the project stays paused.
> - Archive roadmap: at the end, after a closing `ci-usage` measurement and a lower weekly limit.
> - Must not be lost: tests before a merge, the gate before a deploy, the security scans.
> - Measured in `docs/ci-usage.md`: 180 minutes in seven days, about 95 after both items. The repository is public, so
>   the minutes are free: this saves runner time and waiting, not money. Its priority is low.
> - Numbering: prefix `CU`; the next free ID is CU-3.
> - Release: none needed; no item changes the app, and nothing is deployed.
> - Each item re-measures with `ci-usage` before it starts: the estimates come from one week.

## At a glance

| ID | Change | Outcome | Depends on | Mode | Status |
| --- | --- | --- | --- | --- | --- |
| **CU-1** | `skip-e2e-for-tooling-changes` | a pull request that changes only agent tooling (`.claude/`, `AGENTS.md`, the `@softure-ai/skills` version with its lockfile entry and its pins in the workflows) or only unit tests skips `e2e.yml` and `self-host.yml`; every other pull request runs them as today | — | autonomous | done |
| **CU-2** | `skip-checks-on-tested-files` | on a push to `master` the typecheck, the linter and the unit tests are skipped when the same files (the same git tree, `context/` aside) passed them in a `checks` run; the secret scan and `context-doctor` always run | — | autonomous | done |

## Order

CU-1 first: it saves the most. The two items do not depend on each other, but both edit
`scripts/deploy/release-workflows.test.ts`, so they run one after the other.

## Items

### CU-1: Changes that cannot affect the app skip the e2e suites

- **Change ID:** `skip-e2e-for-tooling-changes`
- **Status:** done
- **Outcome:** a pull request that changes only agent tooling (`.claude/`, `AGENTS.md`, the `@softure-ai/skills` version with its lockfile entry and its pins in the workflows) or only unit tests skips `e2e.yml` and `self-host.yml`; every other pull request runs them as today
- **Why:** seven of the eight pull requests merged between 2026-12-26 and 2027-01-02 were such changes and used 81 minutes of e2e
- **Estimated saving:** about 65 minutes a week (81 minutes of skipped jobs, less 8 to 16 minutes for the job that decides)
- **Must not be lost:** e2e before the merge of every change to the app, its dependencies, the Dockerfile or the e2e workflows; the full suites on the tag before every deploy (`release.yml`)
- **Prerequisites:** —
- **Touches (estimate):** `.github/workflows/e2e.yml`, `.github/workflows/self-host.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`
- **Unknowns:** one deciding job in each workflow or one workflow for both (the second costs half as much); non-blocking, settled in the plan
- **Risk:** medium: a rule that is too wide lets an app change through untested. The list names what may skip and everything unknown runs; a lockfile change skips only when the one changed package is `@softure-ai/skills`; the jobs skip by a job-level `if`, so a required check still reports
- **Baseline:** the path filter skips only `context/**`, `docs/**` and `*.md` at the root
- **PRD refs:** — (delivery tooling, no product requirement)
- **Input:** `context/changes/skip-e2e-for-tooling-changes/backlog-input.md`

### CU-2: master does not repeat checks on files a pull request already passed

- **Change ID:** `skip-checks-on-tested-files`
- **Status:** done
- **Outcome:** on a push to `master` the typecheck, the linter and the unit tests are skipped when the same files (the same git tree, `context/` aside) passed them in a `checks` run; the secret scan and `context-doctor` always run
- **Why:** for seven of the eight merges of that week the merged tree was identical to the tested one, and the push repeated 28 minutes of checks
- **Estimated saving:** about 20 minutes a week (28 minutes, less one minute for each of the 8 pushes, whose job still starts)
- **Must not be lost:** checks on every merge whose files differ from the tested ones; the secret scan and `context-doctor` on every push
- **Prerequisites:** —
- **Touches (estimate):** `.github/workflows/checks.yml`, a tested script under `scripts/`, `scripts/deploy/release-workflows.test.ts`
- **Unknowns:** how the tested tree is found (the head commit of the merged pull request, or a cache key made of the tree); non-blocking, settled in the plan
- **Risk:** medium: a wrong match would leave `master` unchecked. Only an identical tree with a green run counts; a missing or unclear answer runs everything; the job keeps its name and reports success or failure on every push, which the agents and a later branch rule read
- **Baseline:** `checks.yml` runs in full on every pull request and every push to `master`
- **PRD refs:** — (delivery tooling, no product requirement)
- **Input:** `context/changes/skip-checks-on-tested-files/backlog-input.md`

## Before the next release

_None._

## Owner decisions and checks

_None._

## Done
- **CU-1** `skip-e2e-for-tooling-changes`: a pull request that changes only documentation, agent tooling or unit tests skips `e2e.yml` and `self-host.yml`; everything else, and every release, runs them as before; archived in `archive/2027-01-02-skip-e2e-for-tooling-changes/`
- **CU-2** `skip-checks-on-tested-files`: on `master` the typecheck, the linter and the unit tests are skipped when the same files passed them in a green `checks` run; the secret scan and `context-doctor` run on every push; archived in `archive/2027-01-02-skip-checks-on-tested-files/`

## Decisions (auto)

- Two items only. Left out: a smaller runner (the standard one is the smallest this repository uses and it is free),
  more caching (npm and Chromium are cached; a Docker or Next.js build cache was examined and declined in issue #40) and
  joining the one-minute jobs (`context-doctor` must stay a job of its own).
- Fewer package bumps (one a day, to the latest version) would save minutes too, but it is a habit, not a change here.
