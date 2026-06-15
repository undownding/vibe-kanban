import type { Database } from "bun:sqlite";
import { randomUUID } from "node:crypto";
import { nextIssueKey } from "./numbering.ts";
import { recordHistory } from "./history.ts";
import type { Issue, IssueStatus } from "../schemas/issue.ts";

/** Raw row shape as stored in sqlite (snake_case columns). */
interface IssueRow {
  id: string;
  key: string;
  number: number;
  prefix: string;
  title: string;
  body: string;
  urls: string | null;
  status: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

function rowToIssue(row: IssueRow): Issue {
  return {
    id: row.id,
    key: row.key,
    number: row.number,
    prefix: row.prefix,
    title: row.title,
    body: row.body,
    urls: row.urls ? (JSON.parse(row.urls) as string[]) : null,
    status: row.status as IssueStatus,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CreateIssueInput {
  title: string;
  body?: string;
  urls?: string[];
  status?: IssueStatus;
}

export interface UpdateIssueInput {
  title?: string;
  body?: string;
  urls?: string[] | null;
  status?: IssueStatus;
}

export interface ListIssuesOptions {
  status?: IssueStatus;
  limit?: number;
  offset?: number;
}

export function createIssue(
  db: Database,
  prefix: string,
  input: CreateIssueInput,
  createdBy: string | null,
): Issue {
  const create = db.transaction(() => {
    const { key, number } = nextIssueKey(db, prefix);
    const now = new Date().toISOString();
    const id = randomUUID();
    db.run(
      `INSERT INTO issues (id, key, number, prefix, title, body, urls, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        key,
        number,
        prefix,
        input.title,
        input.body ?? "",
        input.urls ? JSON.stringify(input.urls) : null,
        input.status ?? "todo",
        createdBy,
        now,
        now,
      ],
    );
    recordHistory(db, id, "created", null, null, createdBy);
    return key;
  });
  return getIssueByKey(db, create())!;
}

export function getIssueByKey(db: Database, key: string): Issue | null {
  const row = db.query<IssueRow, [string]>(`SELECT * FROM issues WHERE key = ?`).get(key);
  return row ? rowToIssue(row) : null;
}

export function listIssues(db: Database, opts: ListIssuesOptions = {}): Issue[] {
  const limit = opts.limit ?? 50;
  const offset = opts.offset ?? 0;
  const rows = opts.status
    ? db
        .query<IssueRow, [string, number, number]>(
          `SELECT * FROM issues WHERE status = ? ORDER BY number DESC LIMIT ? OFFSET ?`,
        )
        .all(opts.status, limit, offset)
    : db
        .query<IssueRow, [number, number]>(
          `SELECT * FROM issues ORDER BY number DESC LIMIT ? OFFSET ?`,
        )
        .all(limit, offset);
  return rows.map(rowToIssue);
}

export function updateIssue(
  db: Database,
  key: string,
  input: UpdateIssueInput,
  actor: string | null = null,
): Issue | null {
  const existing = getIssueByKey(db, key);
  if (!existing) return null;

  const merged = {
    title: input.title ?? existing.title,
    body: input.body ?? existing.body,
    urls: input.urls === undefined ? existing.urls : input.urls,
    status: input.status ?? existing.status,
  };
  const update = db.transaction(() => {
    db.run(
      `UPDATE issues SET title = ?, body = ?, urls = ?, status = ?, updated_at = ? WHERE key = ?`,
      [
        merged.title,
        merged.body,
        merged.urls ? JSON.stringify(merged.urls) : null,
        merged.status,
        new Date().toISOString(),
        key,
      ],
    );
    // Record history only for fields that actually changed. Title/status keep
    // their before/after values; body records only that it changed.
    if (input.title !== undefined && input.title !== existing.title) {
      recordHistory(db, existing.id, "title", existing.title, input.title, actor);
    }
    if (input.status !== undefined && input.status !== existing.status) {
      recordHistory(db, existing.id, "status", existing.status, input.status, actor);
    }
    if (input.body !== undefined && input.body !== existing.body) {
      recordHistory(db, existing.id, "body", null, null, actor);
    }
  });
  update();
  return getIssueByKey(db, key);
}

/** Delete an issue (cascades to its comments). Returns true if a row was removed. */
export function deleteIssue(db: Database, key: string): boolean {
  const res = db.run(`DELETE FROM issues WHERE key = ?`, [key]);
  return res.changes > 0;
}
