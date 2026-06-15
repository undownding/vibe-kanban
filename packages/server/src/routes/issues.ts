import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppEnv } from "../env.ts";
import { ErrorSchema } from "../schemas/common.ts";
import {
  IssueSchema,
  CreateIssueSchema,
  UpdateIssueSchema,
  ListIssuesQuery,
  IssueKeyParam,
} from "../schemas/issue.ts";
import { IssueHistorySchema } from "../schemas/history.ts";
import * as issues from "../services/issues.ts";
import { listHistory } from "../services/history.ts";

const json = (schema: z.ZodTypeAny) => ({ content: { "application/json": { schema } } });

const listRoute = createRoute({
  method: "get",
  path: "/issues",
  tags: ["Issues"],
  summary: "List issues",
  request: { query: ListIssuesQuery },
  responses: { 200: { description: "Issues", ...json(z.array(IssueSchema)) } },
});

const createRoute_ = createRoute({
  method: "post",
  path: "/issues",
  tags: ["Issues"],
  summary: "Create an issue",
  request: { body: json(CreateIssueSchema) },
  responses: {
    201: { description: "Created", ...json(IssueSchema) },
    400: { description: "Invalid input", ...json(ErrorSchema) },
  },
});

const getRoute = createRoute({
  method: "get",
  path: "/issues/{key}",
  tags: ["Issues"],
  summary: "Get an issue by key",
  request: { params: IssueKeyParam },
  responses: {
    200: { description: "Issue", ...json(IssueSchema) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

const patchRoute = createRoute({
  method: "patch",
  path: "/issues/{key}",
  tags: ["Issues"],
  summary: "Update an issue",
  request: { params: IssueKeyParam, body: json(UpdateIssueSchema) },
  responses: {
    200: { description: "Updated", ...json(IssueSchema) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

const historyRoute = createRoute({
  method: "get",
  path: "/issues/{key}/history",
  tags: ["Issues"],
  summary: "Get an issue's change history",
  request: { params: IssueKeyParam },
  responses: {
    200: { description: "History (oldest first)", ...json(z.array(IssueHistorySchema)) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/issues/{key}",
  tags: ["Issues"],
  summary: "Delete an issue",
  request: { params: IssueKeyParam },
  responses: {
    200: { description: "Deleted", ...json(z.object({ success: z.boolean() })) },
    404: { description: "Not found", ...json(ErrorSchema) },
  },
});

export const issuesApp = new OpenAPIHono<AppEnv>()
  .openapi(listRoute, (c) => {
    const { status, limit, offset } = c.req.valid("query");
    return c.json(issues.listIssues(c.get("db"), { status, limit, offset }), 200);
  })
  .openapi(createRoute_, (c) => {
    const body = c.req.valid("json");
    const issue = issues.createIssue(
      c.get("db"),
      c.get("config").issueKeyPrefix,
      body,
      c.get("userId"),
    );
    return c.json(issue, 201);
  })
  .openapi(getRoute, (c) => {
    const { key } = c.req.valid("param");
    const issue = issues.getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Issue not found" }, 404);
    return c.json(issue, 200);
  })
  .openapi(patchRoute, (c) => {
    const { key } = c.req.valid("param");
    const body = c.req.valid("json");
    const issue = issues.updateIssue(c.get("db"), key, body, c.get("userId"));
    if (!issue) return c.json({ error: "Issue not found" }, 404);
    return c.json(issue, 200);
  })
  .openapi(historyRoute, (c) => {
    const { key } = c.req.valid("param");
    const issue = issues.getIssueByKey(c.get("db"), key);
    if (!issue) return c.json({ error: "Issue not found" }, 404);
    return c.json(listHistory(c.get("db"), issue.id), 200);
  })
  .openapi(deleteRoute, (c) => {
    const { key } = c.req.valid("param");
    const ok = issues.deleteIssue(c.get("db"), key);
    if (!ok) return c.json({ error: "Issue not found" }, 404);
    return c.json({ success: true }, 200);
  });
