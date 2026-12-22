# Implementation review: picks-saved-mid-sync-are-followed

- `recordSyncedCursor` still refuses while a request is pending, so a late cursor cannot hide new picks. OK.

Verdict: approve.
