# Plan: restored-instance-copies-notes-again

## Findings

- The guide's statements are run by a test, so they cannot drift from the schema.

## Phases

### Phase 1: a restore step and a self-repair

- Tests first: the guide's statements after a lost store, and a missing note asked for twice.
- Done when they pass and the MCP, sync and index suites stay green.

## Progress

- [x] Phase 1: 81 tests of the three suites green. The round's cheap minor findings ride along: expired sessions and reset links are pruned, and the GitHub App's e-mail permission is named everywhere.

## Decisions (auto)

- The tool that finds a copy missing changes the instance's own table of contents, never the vault; it stays a read-only tool.
