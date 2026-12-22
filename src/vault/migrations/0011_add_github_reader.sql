-- The GitHub account that connected a repository: every sync asks GitHub whether that person may still read it. A
-- source connected before this column names nobody and has to be connected again.
-- Rollback: ALTER TABLE vault.sources DROP COLUMN github_user_id;
--   then DELETE FROM softure.migrations WHERE module = 'vault' AND version = 11;
ALTER TABLE sources ADD COLUMN github_user_id bigint;
