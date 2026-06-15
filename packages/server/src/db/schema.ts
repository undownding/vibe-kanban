import type { Database } from "bun:sqlite";

/** DDL for all tables. Executed once per fresh connection. */
const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS counters (
  prefix  TEXT PRIMARY KEY,
  value   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS issues (
  id          TEXT PRIMARY KEY,
  key         TEXT NOT NULL UNIQUE,
  number      INTEGER NOT NULL,
  prefix      TEXT NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  urls        TEXT,
  status      TEXT NOT NULL DEFAULT 'todo',
  created_by  TEXT REFERENCES users(id),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id          TEXT PRIMARY KEY,
  issue_id    TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  title       TEXT,
  body        TEXT NOT NULL,
  urls        TEXT,
  created_by  TEXT REFERENCES users(id),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS issue_history (
  id           TEXT PRIMARY KEY,
  issue_id     TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  change_type  TEXT NOT NULL,
  from_value   TEXT,
  to_value     TEXT,
  created_by   TEXT REFERENCES users(id),
  created_at   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_comments_issue ON comments(issue_id);
CREATE INDEX IF NOT EXISTS idx_history_issue ON issue_history(issue_id);
`;

/** Create all tables if they do not already exist. */
export function migrate(db: Database): void {
  db.run(SCHEMA_SQL);
}
