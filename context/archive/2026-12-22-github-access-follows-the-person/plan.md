# Plan: github-access-follows-the-person

## Findings

- Copies made before the access was lost stay until the source is disconnected in the panel, as for any other disconnected source.

## Phases

### Phase 1: ask about the person

- Test first: access revoked while the App stays installed; the source must be disconnected and read nothing.
- Done when it passes, together with a renamed repository, a deleted account, a rate limit and an outage.

## Progress

- [x] Phase 1: source and sync tests green; ignoring the answer fails 2 tests.

## Decisions (auto)

- The account id is kept, not the login: a login can change hands.
- Only a clear "no" disconnects; a rate limit, an outage or a refusal to answer leaves the status and reads nothing.
- A repository connected before this change has no account id and has to be connected once more; picks stay. Nothing is released yet.
