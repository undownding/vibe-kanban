import type { Database } from "bun:sqlite";
import { randomUUID } from "node:crypto";
import type { IssueHistory, IssueHistoryType } from "../schemas/history.ts";

interface HistoryRow {
  id: string;
  issue_id: string;
  change_type: string;
  from_value: string | null;
  to_value: string | null;
  created_by: string | null;
  created_at: string;
}

function rowToHistory(row: HistoryRow): IssueHistory {
  return {
    id: row.id,
    issueId: row.issue_id,
    type: row.change_type as IssueHistoryType,
    from: row.from_value,
    to: row.to_value,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

/**
 * Append a change entry for an issue. For `body` changes we intentionally store
 * no before/after value (only the timestamp matters); `title`/`status` pass
 * their old/new values.
 */
export function recordHistory(
  db: Database,
  issueId: string,
  type: IssueHistoryType,
  from: string | null,
  to: string | null,
  createdBy: string | null,
): void {
  db.run(
    `INSERT INTO issue_history (id, issue_id, change_type, from_value, to_value, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [randomUUID(), issueId, type, from, to, createdBy, new Date().toISOString()],
  );
}

/** List an issue's history oldest-first. */
export function listHistory(db: Database, issueId: string): IssueHistory[] {
  const rows = db
    .query<HistoryRow, [string]>(
      `SELECT * FROM issue_history WHERE issue_id = ? ORDER BY created_at ASC, rowid ASC`,
    )
    .all(issueId);
  return rows.map(rowToHistory);
}
