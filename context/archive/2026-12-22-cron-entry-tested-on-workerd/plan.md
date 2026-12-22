# Plan: cron-entry-tested-on-workerd

## Findings

- Miniflare serves `/cdn-cgi/handler/scheduled` without extra flags in the pinned wrangler.
- The list of schedules is read from `softure.config.ts`, so a new schedule is covered without editing the test.

## Phases

### Phase 1: one Workers-only spec

- Add the spec and its project; exclude `*.workers.spec.ts` from the shared projects.
- Done when it passes on workerd and fails when `scheduled` does not run the jobs.

## Progress

- [x] Phase 1: passed on workerd against a migrated Postgres 16 (12 schedules succeeded); with `scheduled` made a no-op in the Worker the spec fails.

## Decisions (auto)

- It runs last and alone: a tick takes the jobs of the whole application, which other specs enqueue.
