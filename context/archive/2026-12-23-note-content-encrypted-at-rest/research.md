# Research: note-content-encrypted-at-rest

## Where note content is stored today

| Place | What | Protected by |
| --- | --- | --- |
| Object store, `v1/<account HMAC>/<path SHA-256>` | the note's bytes | provider only; the key names neither account nor note |
| `vault.notes` | path, version, size, title, tags, aliases, description | provider only |
| `vault.passages` | heading, body, `search_text` (folded title, headings and body), `search_vector`, `embedding` | provider only |

Every write and read of a copy goes through `createAccountNoteStorage` (`src/vault/storage/note-storage.ts`); the table of
contents is written by `recordCopied` and read by `listNotes` (`sync-store.ts`) and `listPendingNotes` (`index-store.ts`);
passages are written by `replaceNotePassages` and read only by `search-passages.ts`. Every context that touches them
already holds `keySecret` (sync, index, MCP read context, hit-rate fixture).

## Keyword search

`buildKeywordQuery` matches each folded query word as a prefix of at most its first five letters (`abcde:*`); words
shorter than two letters are ignored. A passage matches a query prefix `p` (2 to 5 letters) exactly when one of its
folded words starts with `p`. So storing, per word, a keyed token of each of its prefixes of 2 to 5 letters and querying
the token of the query word's prefix gives the same matches without the words themselves. `ts_rank_cd` still ranks by
how many and how close the matching tokens are.

The trigram fallback (`word_similarity` on `search_text`) needs the letters, so it cannot run on keyed tokens. Typos are
still found by the search by meaning wherever a model is configured (the hosted instance); a keyword-only instance finds
only correctly spelled prefixes.

## What stays readable in the database

- Note paths (folder and file names): every folder filter, sort and join runs on them in SQL.
- The vectors of passages: pgvector ranks them in SQL. A vector is not the text, but it carries its meaning.
- Which passages of one account share a word prefix (the tokens are equal within an account, different across accounts).
- Sizes, versions and times.

## Keys

HKDF-SHA256 over `VAULT_STORAGE_KEY_SECRET` with the account id in `info` gives two keys per account: one for AES-256-GCM
(copies and text columns, additional data naming the account and the note or field) and one for HMAC tokens. A value
copied to another account's row does not open, so a query that named the wrong account would return nothing readable.

## Checked and not taken

- A separate keyring for the Obsidian Sync credentials: headless sync has to open them on the server, so another
  keyring in the same secret store protects nothing more. They already sit under `VAULT_SOURCE_KEYS`, bound to the account.
- Row-level security on `user_id`: every query names the account already, and connections through a pool would need a
  per-request role. The account-bound keys above give the second line instead.
- Error logs: the logger already records error labels without their parameters (observability 0.8.18+).
