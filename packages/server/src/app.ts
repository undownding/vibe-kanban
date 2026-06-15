import { OpenAPIHono } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import { HTTPException } from "hono/http-exception";
import type { Database } from "bun:sqlite";
import { loadConfig, type Config } from "./config.ts";
import type { AppEnv } from "./env.ts";
import { apiKeyAuth } from "./middleware/auth.ts";
import { issuesApp } from "./routes/issues.ts";
import { commentsApp } from "./routes/comments.ts";

/**
 * Build the kanban API. The database and config are injected so tests can pass
 * an in-memory db; in production the Next.js route handler / standalone entry
 * supplies a file-backed db.
 */
export function createApp(db: Database, config: Config = loadConfig()) {
  const base = new OpenAPIHono<AppEnv>({
    defaultHook: (result, c) => {
      if (!result.success) {
        const issue = result.error.issues[0];
        const where = issue?.path.join(".");
        return c.json(
          { error: `Validation failed${where ? ` at ${where}` : ""}: ${issue?.message ?? "invalid input"}` },
          400,
        );
      }
    },
  });

  // Inject request-scoped context for every API route.
  base.use("/api/*", async (c, next) => {
    c.set("db", db);
    c.set("config", config);
    await next();
  });

  // Protect the data routes (issues + nested comments). Docs/health stay public.
  base.use("/api/issues", apiKeyAuth);
  base.use("/api/issues/*", apiKeyAuth);

  base.get("/api/health", (c) => c.json({ status: "ok" }));

  // Mount routers under /api and capture the chained type for the RPC client.
  const app = base.route("/api", issuesApp).route("/api", commentsApp);

  // Document how to authenticate: the system API key, sent either as a Bearer
  // token or via the x-api-key header. This drives Swagger UI's "Authorize".
  app.openAPIRegistry.registerComponent("securitySchemes", "Bearer", {
    type: "http",
    scheme: "bearer",
    description: "System API key sent as `Authorization: Bearer <API_KEY>`.",
  });
  app.openAPIRegistry.registerComponent("securitySchemes", "ApiKeyHeader", {
    type: "apiKey",
    in: "header",
    name: "x-api-key",
    description: "System API key sent in the `x-api-key` header.",
  });

  // OpenAPI document + Swagger UI. Registered at the root `/openapi.json`
  // (served directly by the standalone server) and at `/api/openapi.json`
  // (reachable through the Next.js `/api/*` catch-all, where a rewrite maps
  // the nice `/openapi.json` URL onto it). Either scheme satisfies auth.
  const security: Record<string, string[]>[] = [{ Bearer: [] }, { ApiKeyHeader: [] }];
  const openApiDoc = {
    openapi: "3.0.0",
    info: { title: "Vibe Kanban API", version: "0.1.0" },
    security,
  };
  app.doc("/openapi.json", openApiDoc);
  app.doc("/api/openapi.json", openApiDoc);
  app.get("/api/ui", swaggerUI({ url: "/api/openapi.json" }));

  // Map thrown HTTPExceptions (e.g. auth failures) to a JSON error body.
  app.onError((err, c) => {
    if (err instanceof HTTPException) {
      return c.json({ error: err.message }, err.status);
    }
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  });

  return app;
}

/** App type used by the RPC client (`hc<AppType>`). */
export type AppType = ReturnType<typeof createApp>;

// Re-export domain types so consumers (client, web UI) get them from one place.
export type { Issue, IssueStatus } from "./schemas/issue.ts";
export type { Comment } from "./schemas/comment.ts";
export type { IssueHistory, IssueHistoryType } from "./schemas/history.ts";
