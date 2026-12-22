# Implementation review: logs-name-errors-not-values

- Next.js itself prints an unhandled request error to the process's own output; that line does not go through these loggers and is not exported. The web requests write no note text, only the account's sentence about its vault. Recorded as a remaining minor point in issue #94.

Verdict: approve.
