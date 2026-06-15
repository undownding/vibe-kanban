import { z } from "@hono/zod-openapi";
import { UrlsSchema, PaginationQuery } from "./common.ts";

/** Kanban board columns. */
export const IssueStatusSchema = z
  .enum(["todo", "in_progress", "in_review", "blocked", "wait_for_merge", "done"])
  .openapi("IssueStatus", { example: "todo" });

export type IssueStatus = z.infer<typeof IssueStatusSchema>;

/** Full issue as returned by the API. */
export const IssueSchema = z
  .object({
    id: z.string().openapi({ example: "8f2b…" }),
    key: z.string().openapi({ example: "TASK-1" }),
    number: z.number().int().openapi({ example: 1 }),
    prefix: z.string().openapi({ example: "TASK" }),
    title: z.string().openapi({ example: "Set up CI" }),
    body: z.string().openapi({ example: "## Steps\n- do the thing" }),
    urls: UrlsSchema.nullable(),
    status: IssueStatusSchema,
    createdBy: z.string().nullable().openapi({ example: "system" }),
    createdAt: z.string().openapi({ example: "2026-06-15T00:00:00.000Z" }),
    updatedAt: z.string().openapi({ example: "2026-06-15T00:00:00.000Z" }),
  })
  .openapi("Issue");

export type Issue = z.infer<typeof IssueSchema>;

/** Body for creating an issue. Only title is required. */
export const CreateIssueSchema = z
  .object({
    title: z.string().min(1).openapi({ example: "Set up CI" }),
    body: z.string().optional().openapi({ example: "markdown body" }),
    urls: UrlsSchema.optional(),
    status: IssueStatusSchema.optional(),
  })
  .openapi("CreateIssue");

/** Body for updating an issue. All fields optional. */
export const UpdateIssueSchema = z
  .object({
    title: z.string().min(1).optional(),
    body: z.string().optional(),
    urls: UrlsSchema.nullable().optional(),
    status: IssueStatusSchema.optional(),
  })
  .openapi("UpdateIssue");

/** Query params for listing issues. */
export const ListIssuesQuery = PaginationQuery.extend({
  status: IssueStatusSchema.optional(),
});

/** Path param: issue key like TASK-1. */
export const IssueKeyParam = z.object({
  key: z.string().openapi({ param: { name: "key", in: "path" }, example: "TASK-1" }),
});
