-- Until when one step holds the account's indexing, as `sync_lease_until` does for its sync: two steps at once would embed
-- the same notes twice, and every call to the model is paid.
-- Rollback: ALTER TABLE vault.sources DROP COLUMN index_lease_until;
--   then DELETE FROM softure.migrations WHERE module = 'vault' AND version = 10;
ALTER TABLE sources ADD COLUMN index_lease_until timestamptz;
