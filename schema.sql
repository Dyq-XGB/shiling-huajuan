-- Cloudflare D1 (SQLite) 建表语句
-- 在 Cloudflare D1 控制台 -> Console 中粘贴执行一次即可

CREATE TABLE IF NOT EXISTS user_saves (
  sync_key TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_saves_updated ON user_saves(updated_at);
