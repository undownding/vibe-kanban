import type { Database } from "bun:sqlite";

/**
 * Atomically allocate the next sequence number for a prefix and return the
 * full issue key (e.g. "TASK-1"). The upsert + RETURNING runs as a single
 * statement, so concurrent creates never collide or skip numbers.
 */
export function nextIssueKey(db: Database, prefix: string): { key: string; number: number } {
  const row = db
    .query<{ value: number }, [string]>(
      `INSERT INTO counters (prefix, value) VALUES (?, 1)
       ON CONFLICT(prefix) DO UPDATE SET value = value + 1
       RETURNING value`,
    )
    .get(prefix);

  if (!row) throw new Error("failed to allocate issue number");
  return { key: `${prefix}-${row.value}`, number: row.value };
}
