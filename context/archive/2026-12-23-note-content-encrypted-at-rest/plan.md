# Plan: note-content-encrypted-at-rest

## Approach

One module, `src/vault/content/account-cipher.ts`, derives an account's keys and seals bytes, seals text and makes
search tokens. The note store, the table of contents and the passages use it at their single write and read points.
A migration relaxes the length checks to fit sealed values, drops the trigram index and starts copies and the index over.

## Phases

### Phase 1: the cipher

- Tests first: bytes and text round-trip; another account, another field or a changed byte does not open; tokens are
  stable within an account and differ across accounts; a query prefix finds exactly the words that start with it.
- Done when `account-cipher.test.ts` passes.

### Phase 2: copies, table of contents and passages

- Copies sealed in `createAccountNoteStorage`; a copy that does not open reads as missing, so the next sync copies it again.
- `recordCopied` seals title, tags, aliases and description; `listNotes` and `listPendingNotes` open them.
- `replaceNotePassages` gets sealed heading and body and tokens for `search_text`; `search-passages.ts` queries tokens and
  opens the hits; the trigram fallback goes.
- Migration `0012`: checks widened, trigram index dropped, passages and table of contents cleared, sync cursors reset.
- Tests: the stored row and object hold no plain text of a fixture note; existing search, sync and tool tests pass.
- Done when typecheck, lint and the full unit suite pass.

## Progress

- [x] Phase 1: the cipher (`npx vitest run src/vault/content`: 9 passed; 1b8606f)
- [x] Phase 2: copies, table of contents and passages (`npx vitest run src/vault src/mcp src/reviewer`: 605 passed; typecheck and lint green; the stored-row test fails with the body written unsealed)

## Decisions (auto)

- Keys derived from `VAULT_STORAGE_KEY_SECRET` (HKDF, per account), no new secret: the owner's step list stays the same,
  and a self-hosted instance needs no new setting. Rotating it already means copying every note again.
- The trigram typo fallback is dropped rather than keeping the folded text readable; search by meaning covers typos.
- Kept in this repository, not a SOFTURE package: the keys follow this product's account layout and the tokens follow its
  keyword query.
