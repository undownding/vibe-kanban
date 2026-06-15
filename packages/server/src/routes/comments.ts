import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppEnv } from "../env.ts";
import { ErrorSchema } from "../schemas/common.ts";
import {
  CommentSchema,
  CreateCommentSchema,
  UpdateCommentSchema,
  CommentParams,
} from "../schemas/comment.ts";
import { IssueKeyParam } from "../schemas/issue.ts";
import { getIssueByKey } from "../services/issues.ts";
import * as comments from "../services/comments.ts";

const json = (schema: z.ZodTypeAny) => ({ content: { "application/json": { schema } } });

const listRoute = createRoute({
  method: "get",
  path: "/issues/{key}/comments",
  tags: ["Comments"],
  summary: "List comments on an issue",
  request: { params: IssueKeyParam },
  responses: {
    200: { description: "Comments", ...json(z.array(CommentSchema)) },
    404: { description: "Issue not found", ...json(ErrorSchema) },
  },
});

const createCommentRoute = createRoute({
  method: "post",
  path: "/issues/{key}/comments",
  tags: ["Comments"],
  summary: "Add a comment to an issue",
  request: { params: IssueKeyParam, body: json(CreateCommentSchema) },
  responses: {
    201: { description: "Created", ...json(CommentSchema) },
    404: { description: "Issue not found", ...json(ErrorSchema) },
  },
});

const patchCommentRoute = createRoute({
  method: "patch",
  path: "/issues/{key}/comments/{id}",
  tags: ["Comments"],
  summary: "Update a comment",
  request: { params: CommentParams, body: json(UpdateCommentSchema) },
  responses: {
    200: { description: "Updated", ...json(CommentSchema) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

const deleteCommentRoute = createRoute({
  method: "delete",
  path: "/issues/{key}/comments/{id}",
  tags: ["Comments"],
  summary: "Delete a comment",
  request: { params: CommentParams },
  responses: {
    200: { description: "Deleted", ...json(z.object({ success: z.boolean() })) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

export const commentsApp = new OpenAPIHono<AppEnv>()
  .openapi(listRoute, (c) => {
    const { key } = c.req.valid("param");
    const issue = getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Issue not found" }, 404);
    return c.json(comments.listComments(c.get("db"), issue.id), 200);
  })
  .openapi(createCommentRoute, (c) => {
    const { key } = c.req.valid("param");
    const body = c.req.valid("json");
    const issue = getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Issue not found" }, 404);
    const comment = comments.createComment(c.get("db"), issue.id, body, c.get("userId"));
    return c.json(comment, 201);
  })
  .openapi(patchCommentRoute, (c) => {
    const { key, id } = c.req.valid("param");
    const body = c.req.valid("json");
    const issue = getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Comment not found" }, 404);
    const comment = comments.updateComment(c.get("db"), issue.id, id, body);
    if (!comment) return c.json({ error: "Comment not found" }, 404);
    return c.json(comment, 200);
  })
  .openapi(deleteCommentRoute, (c) => {
    const { key, id } = c.req.valid("param");
    const issue = getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Comment not found" }, 404);
    const ok = comments.deleteComment(c.get("db"), issue.id, id);
    if (!ok) return c.json({ error: "Comment not found" }, 404);
    return c.json({ success: true }, 200);
  });
