import { z } from "@hono/zod-openapi";

/**
 * Kinds of recorded issue change.
 * - `created`: the issue was created.
 * - `title` / `status`: the field changed; `from`/`to` hold the old/new values.
 * - `body`: the body changed; only the timestamp is recorded (`from`/`to` null).
 */
export const IssueHistoryTypeSchema = z
  .enum(["created", "title", "status", "body"])
  .openapi("IssueHistoryType", { example: "status" });

export type IssueHistoryType = z.infer<typeof IssueHistoryTypeSchema>;

export const IssueHistorySchema = z
  .object({
    id: z.string(),
    issueId: z.string(),
    type: IssueHistoryTypeSchema,
    from: z.string().nullable().openapi({ example: "todo" }),
    to: z.string().nullable().openapi({ example: "in_progress" }),
    createdBy: z.string().nullable().openapi({ example: "system" }),
    createdAt: z.string().openapi({ example: "2026-06-15T00:00:00.000Z" }),
  })
  .openapi("IssueHistory");

export type IssueHistory = z.infer<typeof IssueHistorySchema>;
