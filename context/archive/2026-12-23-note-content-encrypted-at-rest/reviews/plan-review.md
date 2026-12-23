# Plan review: note-content-encrypted-at-rest

| # | Severity | Finding | Decision |
| --- | --- | --- | --- |
| 1 | Warning | Sealed values are longer than the current `CHECK` limits (body 4,000, heading 2,000, title 500, search_text 8,000). | Accepted: migration 0012 widens them; the code caps tokens so `search_text` stays bounded. |
| 2 | Warning | Rows written before the migration hold plain text that the new code cannot open. | Accepted: the migration clears the table of contents and passages and resets cursors, so the next sync copies and indexes everything again; no production data exists. |
| 3 | Suggestion | A copy that does not open could hide a wrong key. | Accepted as designed: it reads as missing, the note row is forgotten and copied again under the current key, which is also what a changed key secret does to the key layout. |
| 4 | Suggestion | `search-performance.test.ts` measures the trigram fallback. | Accepted: the test follows the new query. |

Verdict: ready to implement.
