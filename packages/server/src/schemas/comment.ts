import { z } from "@hono/zod-openapi";
import { UrlsSchema } from "./common.ts";

/** Full comment as returned by the API. */
export const CommentSchema = z
  .object({
    id: z.string().openapi({ example: "1c9a…" }),
    issueId: z.string().openapi({ example: "8f2b…" }),
    title: z.string().nullable().openapi({ example: "A note" }),
    body: z.string().openapi({ example: "Looks good to me" }),
    urls: UrlsSchema.nullable(),
    createdBy: z.string().nullable().openapi({ example: "system" }),
    createdAt: z.string().openapi({ example: "2026-06-15T00:00:00.000Z" }),
    updatedAt: z.string().openapi({ example: "2026-06-15T00:00:00.000Z" }),
  })
  .openapi("Comment");

export type Comment = z.infer<typeof CommentSchema>;

/** Body for creating a comment. Title is optional; body required. */
export const CreateCommentSchema = z
  .object({
    title: z.string().min(1).optional(),
    body: z.string().min(1).openapi({ example: "markdown comment" }),
    urls: UrlsSchema.optional(),
  })
  .openapi("CreateComment");

/** Body for updating a comment. All fields optional. */
export const UpdateCommentSchema = z
  .object({
    title: z.string().min(1).nullable().optional(),
    body: z.string().min(1).optional(),
    urls: UrlsSchema.nullable().optional(),
  })
  .openapi("UpdateComment");

/** Path params for a comment nested under an issue. */
export const CommentParams = z.object({
  key: z.string().openapi({ param: { name: "key", in: "path" }, example: "TASK-1" }),
  id: z.string().openapi({ param: { name: "id", in: "path" }, example: "1c9a…" }),
});
