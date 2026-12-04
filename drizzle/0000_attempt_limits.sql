CREATE TABLE IF NOT EXISTS attempt_limits (
  visitor TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
