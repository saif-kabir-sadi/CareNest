-- Adds Google account binding to databases created before Google sign-in.
BEGIN;

ALTER TABLE users ADD COLUMN IF NOT EXISTS google_subject varchar(255);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_subject ON users (google_subject);

COMMIT;
