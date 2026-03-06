CREATE TABLE IF NOT EXISTS leaderboard_entries (
  name_norm TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  best_score INTEGER NOT NULL CHECK (best_score >= 0),
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_score
ON leaderboard_entries (best_score DESC, updated_at ASC);

CREATE TABLE IF NOT EXISTS used_runs (
  run_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_used_runs_created_at
ON used_runs (created_at DESC);
