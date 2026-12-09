-- eSIMDealer.net v18 — password reset tokens + Google sign-in.
-- The app ALSO auto-creates/applies this on first use (guarded
-- statements in app/lib/auth.ts), because the Git deploy only runs
-- `wrangler deploy`. This file is the canonical schema for manual runs:
--   wrangler d1 migrations apply esimdealer-net-db
--   or: wrangler d1 execute esimdealer-net-db --file=migrations/0002_password_reset.sql
--
-- NOTE on the ALTER below: databases created by the v18 app code
-- already have users.google_id (it is part of the CREATE TABLE), so
-- the ALTER fails there with "duplicate column name" — that is
-- expected; skip that one statement and run the rest.

-- Password reset: only the token's SHA-256 hash is stored; tokens
-- expire after 1 hour (expires_at) and are single-use (used_at).
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_hash ON password_reset_tokens (token_hash);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user ON password_reset_tokens (user_id);

-- Google sign-in: the Google account id ("sub") for linked accounts.
-- NULL for password-only accounts. On v18-schema databases
-- password_hash / salt are nullable so Google-only accounts store
-- NULL there; v3-era databases keep their NOT NULL columns and the
-- app stores an unusable random hash for Google-only users instead.
ALTER TABLE users ADD COLUMN google_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users (google_id);
