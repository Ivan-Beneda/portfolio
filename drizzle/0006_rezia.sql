-- One row per production. Public slots expire, local desks persist.
CREATE TABLE IF NOT EXISTS rezia_runs (
  slot INTEGER PRIMARY KEY,
  scope TEXT NOT NULL UNIQUE,
  version INTEGER NOT NULL CHECK(version >= 0),
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  updated_ms INTEGER NOT NULL,
  expires_ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rezia_free_slot ON rezia_runs (expires_ms);
