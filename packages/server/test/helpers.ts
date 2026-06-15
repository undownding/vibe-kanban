import { createApp } from "../src/app.ts";
import { openDb } from "../src/db/index.ts";
import type { Config } from "../src/config.ts";

export const TEST_API_KEY = "test-key-123";

const TEST_CONFIG: Config = {
  apiKey: TEST_API_KEY,
  issueKeyPrefix: "FOO",
  databasePath: ":memory:",
  port: 0,
};

/**
 * Build a fresh app backed by an in-memory sqlite db, plus a `request` helper
 * that attaches the test API key by default. Each call is fully isolated.
 */
export function makeTestApp(config: Partial<Config> = {}) {
  const db = openDb(":memory:");
  const app = createApp(db, { ...TEST_CONFIG, ...config });

  function request(path: string, init: RequestInit & { auth?: boolean } = {}) {
    const { auth = true, headers, ...rest } = init;
    const finalHeaders = new Headers(headers);
    if (auth && !finalHeaders.has("Authorization")) {
      finalHeaders.set("Authorization", `Bearer ${config.apiKey ?? TEST_API_KEY}`);
    }
    if (rest.body && !finalHeaders.has("Content-Type")) {
      finalHeaders.set("Content-Type", "application/json");
    }
    return app.request(path, { ...rest, headers: finalHeaders });
  }

  /** Convenience: POST JSON helper. */
  function postJson(path: string, body: unknown, init: RequestInit & { auth?: boolean } = {}) {
    return request(path, { ...init, method: "POST", body: JSON.stringify(body) });
  }

  return { app, db, request, postJson };
}
