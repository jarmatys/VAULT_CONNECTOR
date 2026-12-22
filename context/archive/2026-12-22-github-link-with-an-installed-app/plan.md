# Plan: github-link-with-an-installed-app

## Findings

- The proof of ownership is unchanged: the callback still checks the installation with the person's own GitHub token.

## Phases

### Phase 1: a renewed link state

- Tests first: a return without a state with and without a waiting link, another person's installation, the two kinds of rate limit.
- Done when they pass and the link tests stay green.

## Progress

- [x] Phase 1: 37 tests of the GitHub source green; the new ones fail without the change.

## Decisions (auto)

- A return without a state opens nothing unless the account has a waiting link, so a crafted address cannot start one.
