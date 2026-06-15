export interface Config {
  /** API key for system-level access. Required. */
  apiKey: string;
  /** Prefix for issue keys, e.g. "FOO" -> FOO-1. */
  issueKeyPrefix: string;
  /** sqlite file path, or ":memory:" for an in-memory db. */
  databasePath: string;
  /** Port used by the standalone Bun.serve entrypoint. */
  port: number;
}

/**
 * Build a Config from environment variables, with sensible defaults.
 * In tests we usually construct the app directly with an in-memory db and a
 * fixed key instead of relying on the process environment.
 */
export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const apiKey = env.API_KEY;
  if (!apiKey) {
    throw new Error(
      "API_KEY is required. Set it in your environment (e.g. apps/web/.env.local) before starting the app.",
    );
  }
  return {
    apiKey,
    issueKeyPrefix: (env.ISSUE_KEY_PREFIX ?? "TASK").toUpperCase(),
    databasePath: env.DATABASE_PATH ?? "./data/kanban.db",
    port: env.PORT ? Number(env.PORT) : 3001,
  };
}
