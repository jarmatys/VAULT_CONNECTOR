# Plan: unlimited-instance-has-no-trial-end

## Findings

- The jobs runner refuses a handler without a declared queue, so the schedule and the handler are chosen together.

## Phases

### Phase 1: no reminders and a neutral plan name

- Tests first: the schedules and handlers per setting, and the plan's name in every state.
- Done when they pass and the job worker starts with both settings.

## Progress

- [x] Phase 1: the tests pass, and `scripts/worker.ts` started on Postgres 16 with both settings.

## Decisions (auto)

- Billing's trial itself stays: its state decides nothing on an unlimited instance, and the hosted version uses the same code.
