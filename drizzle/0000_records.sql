CREATE TABLE records (
  game TEXT NOT NULL CHECK (game IN ('ember','luna','crates','flux')),
  stage INTEGER NOT NULL CHECK (stage BETWEEN 0 AND 24),
  score INTEGER NOT NULL CHECK (score >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (game,stage)
) WITHOUT ROWID;
