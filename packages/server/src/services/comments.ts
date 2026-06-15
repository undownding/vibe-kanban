import type { Database } from "bun:sqlite";
import { randomUUID } from "node:crypto";
import type { Comment } from "../schemas/comment.ts";

interface CommentRow {
  id: string;
  issue_id: string;
  title: string | null;
  body: string;
  urls: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

function rowToComment(row: CommentRow): Comment {
  return {
    id: row.id,
    issueId: row.issue_id,
    title: row.title,
    body: row.body,
    urls: row.urls ? (JSON.parse(row.urls) as string[]) : null,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface CreateCommentInput {
  title?: string;
  body: string;
  urls?: string[];
}

export interface UpdateCommentInput {
  title?: string | null;
  body?: string;
  urls?: string[] | null;
}

export function createComment(
  db: Database,
  issueId: string,
  input: CreateCommentInput,
  createdBy: string | null,
): Comment {
  const id = randomUUID();
  const now = new Date().toISOString();
  db.run(
    `INSERT INTO comments (id, issue_id, title, body, urls, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      issueId,
      input.title ?? null,
      input.body,
      input.urls ? JSON.stringify(input.urls) : null,
      createdBy,
      now,
      now,
    ],
  );
  return getComment(db, id)!;
}

export function getComment(db: Database, id: string): Comment | null {
  const row = db.query<CommentRow, [string]>(`SELECT * FROM comments WHERE id = ?`).get(id);
  return row ? rowToComment(row) : null;
}

export function listComments(db: Database, issueId: string): Comment[] {
  const rows = db
    .query<CommentRow, [string]>(`SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC`)
    .all(issueId);
  return rows.map(rowToComment);
}

export function updateComment(
  db: Database,
  issueId: string,
  id: string,
  input: UpdateCommentInput,
): Comment | null {
  const existing = getComment(db, id);
  if (!existing || existing.issueId !== issueId) return null;

  const merged = {
    title: input.title === undefined ? existing.title : input.title,
    body: input.body ?? existing.body,
    urls: input.urls === undefined ? existing.urls : input.urls,
  };
  db.run(`UPDATE comments SET title = ?, body = ?, urls = ?, updated_at = ? WHERE id = ?`, [
    merged.title,
    merged.body,
    merged.urls ? JSON.stringify(merged.urls) : null,
    new Date().toISOString(),
    id,
  ]);
  return getComment(db, id);
}

export function deleteComment(db: Database, issueId: string, id: string): boolean {
  const res = db.run(`DELETE FROM comments WHERE id = ? AND issue_id = ?`, [id, issueId]);
  return res.changes > 0;
}
