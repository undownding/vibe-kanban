import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import type { AppEnv } from "../env.ts";
import { SYSTEM_USER_ID } from "../db/seed.ts";

/** Extract an API key from either `Authorization: Bearer <key>` or `x-api-key`. */
function extractKey(c: { req: { header: (n: string) => string | undefined } }): string | undefined {
  const auth = c.req.header("Authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice("Bearer ".length).trim();
  return c.req.header("x-api-key") ?? undefined;
}

/**
 * Require a valid API key. On success, resolves the request to the system user.
 * Reads the expected key from the config stored in the request context.
 */
export const apiKeyAuth = createMiddleware<AppEnv>(async (c, next) => {
  const expected = c.get("config").apiKey;
  const provided = extractKey(c);
  if (!provided || provided !== expected) {
    throw new HTTPException(401, { message: "Invalid or missing API key" });
  }
  c.set("userId", SYSTEM_USER_ID);
  await next();
});
