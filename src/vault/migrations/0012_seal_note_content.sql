-- Note content sealed by the app (account-cipher.ts): the table of contents' title, tags, aliases and description and a
-- passage's heading and body hold AES-256-GCM values under the account's key, and `search_text` holds keyed tokens of
-- the words' prefixes instead of the words, so the trigram index has nothing left to compare. Sealed values are longer
-- than the text, hence the wider checks. Rows written before hold plain text the app no longer reads: the table of
-- contents (and with it the passages) is cleared and every sync starts over, so the next run copies and indexes every
-- note again, sealed. The copies in object storage are overwritten at the same keys.
-- Rollback: there is none that keeps the data; restore the previous release and its backup.
--   DELETE FROM softure.migrations WHERE module = 'vault' AND version = 12; then re-apply the old checks by hand.

DELETE FROM notes;
UPDATE sources SET synced_cursor = NULL;

DROP INDEX IF EXISTS passages_search_text_trgm_idx;

ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_title_check;
ALTER TABLE notes DROP CONSTRAINT IF EXISTS notes_description_check;
ALTER TABLE notes
  ADD CONSTRAINT notes_title_check CHECK (char_length(title) BETWEEN 1 AND 4000),
  ADD CONSTRAINT notes_description_check CHECK (char_length(description) <= 12000);

ALTER TABLE passages DROP CONSTRAINT IF EXISTS passages_heading_check;
ALTER TABLE passages DROP CONSTRAINT IF EXISTS passages_body_check;
ALTER TABLE passages DROP CONSTRAINT IF EXISTS passages_search_text_check;
ALTER TABLE passages
  ADD CONSTRAINT passages_heading_check CHECK (char_length(heading) <= 12000),
  ADD CONSTRAINT passages_body_check CHECK (char_length(body) BETWEEN 1 AND 12000),
  ADD CONSTRAINT passages_search_text_check CHECK (char_length(search_text) <= 64000);
