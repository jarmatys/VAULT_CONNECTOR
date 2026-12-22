# Implementation review: slow-models-finish-the-index

- The lock and the deadlock need two connections, which the test database does not have; they follow from Postgres' documented row lock rules. OK.

Verdict: approve.
