# Plan: hosted-database-reads-are-fresh

## Findings

- The later roadmap's item for the hosting account still shows the old command; the roadmap is written by its own workflow, and the release check catches a configuration made from it.

## Phases

### Phase 1: the flag and a guard

- Tests first: what counts as caching disabled, an unreadable answer, the guide's command.
- Done when they pass and the release dry run on the pull request is green.

## Progress

- [x] Phase 1: the deploy tests are green; the guard was checked against the output format of the pinned wrangler's source.

## Decisions (auto)

- Caching off for the whole application rather than two connections: nearly every read must be fresh.
