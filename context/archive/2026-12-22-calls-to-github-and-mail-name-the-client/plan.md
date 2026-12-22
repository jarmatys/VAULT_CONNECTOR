# Plan: calls-to-github-and-mail-name-the-client

## Findings

- `@softure-ai/connections` and `@softure-ai/mailing` send no `User-Agent` themselves; reported to the owner.

## Phases

### Phase 1: name the client

- Test first: the fake refuses a request without the header; linking, checking and reading fail.
- Done when the source tests, the mail test and the Workers e2e suite pass.

## Progress

- [x] Phase 1: source, mail and typecheck green; removing the header fails 2 mail tests and the link tests.

## Decisions (auto)

- Added in this repository's own `fetch`, passed to the packages: the command in #94 allows no change to another repository.
