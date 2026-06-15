import { hc } from "hono/client";
import type { AppType } from "@vibe-kanban/server";

export interface KanbanClientOptions {
  /** Base URL of the deployment, e.g. "http://localhost:3000". */
  baseUrl: string;
  /** System-level API key sent as a Bearer token. */
  apiKey: string;
}

/**
 * Create a fully typed RPC client for the Vibe Kanban API.
 *
 * @example
 * const client = createKanbanClient({ baseUrl: "http://localhost:3000", apiKey });
 * const res = await client.api.issues.$post({ json: { title: "Hello" } });
 * const issue = await res.json();
 */
export function createKanbanClient({ baseUrl, apiKey }: KanbanClientOptions) {
  return hc<AppType>(baseUrl, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
}

export type KanbanClient = ReturnType<typeof createKanbanClient>;
export type { AppType };
