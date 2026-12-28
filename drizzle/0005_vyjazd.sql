-- Bounded, synthetic dispatch workspaces. Reuse an expired slot on demand.
CREATE TABLE IF NOT EXISTS vyjazd_desks (
  slot INTEGER PRIMARY KEY,
  scope TEXT NOT NULL UNIQUE CHECK(length(scope) = 64),
  revision INTEGER NOT NULL CHECK(revision BETWEEN 1 AND 140),
  payload TEXT NOT NULL CHECK(length(CAST(payload AS BLOB)) <= 131072 AND json_valid(payload)),
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS vyjazd_expiry ON vyjazd_desks (expires);
