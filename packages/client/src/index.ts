import { hc } from "hono/client";
import type { AppType } from "@vibe-kanban/server";

export interface KanbanClientOptions {
  /** Base URL of the deployment, e.g. "http://localhost:3000". */
  baseUrl: string;
  /** System-level API key sent as a Bearer token. */
  apiKey: string;
  /** Custom fetch implementation (e.g. to force `cache: "no-store"` on the server). */
  fetch?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
}

/**
 * Create a fully typed RPC client for the Vibe Kanban API.
 *
 * @example
 * const client = createKanbanClient({ baseUrl: "http://localhost:3000", apiKey });
 * const res = await client.api.issues.$post({ json: { title: "Hello" } });
 * const issue = await res.json();
 */
export function createKanbanClient({ baseUrl, apiKey, fetch: customFetch }: KanbanClientOptions) {
  return hc<AppType>(baseUrl, {
    headers: { Authorization: `Bearer ${apiKey}` },
    ...(customFetch ? { fetch: customFetch } : {}),
  });
}

export type KanbanClient = ReturnType<typeof createKanbanClient>;
export type { AppType };
