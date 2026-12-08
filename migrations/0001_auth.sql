-- eSIMDealer.net v3 — user accounts, sessions, saved addresses.
-- The app ALSO auto-creates these tables on first use
-- (CREATE TABLE IF NOT EXISTS in app/lib/auth.ts), because the Git
-- deploy only runs `wrangler deploy`. This file is the canonical schema
-- for manual runs:  wrangler d1 migrations apply esimdealer-net-db
--               or: wrangler d1 execute esimdealer-net-db --file=migrations/0001_auth.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

CREATE TABLE IF NOT EXISTS saved_addresses (
  user_id TEXT NOT NULL,
  address TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, address)
);

CREATE INDEX IF NOT EXISTS idx_saved_addresses_user ON saved_addresses (user_id);
