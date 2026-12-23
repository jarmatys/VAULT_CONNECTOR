# Implementation review: note-content-encrypted-at-rest

| # | Severity | Finding | Decision |
| --- | --- | --- | --- |
| 1 | Suggestion | Every tool call opens the title and tags of each shared note; on 5,000 notes that is about ten thousand small AES-GCM opens. | Accepted: measured in the 5,000-note sync test without a timeout change; one key derivation per call. |
| 2 | Suggestion | A table-of-contents row that does not open fails the whole answer. | Accepted: after migration 0012 every row is written sealed, and a broken row should be seen, not hidden. |
| 3 | Suggestion | `search_text` now holds up to about 59,000 characters for a long passage. | Accepted: the check allows 64,000, and the tsvector index stays small since tokens repeat. |

No drift from the plan. Verdict: ready to archive.
