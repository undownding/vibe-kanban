import "server-only";
import { headers } from "next/headers";
import { createKanbanClient } from "@vibe-kanban/client";

/**
 * Build a Kanban RPC client for server-side use. The API key is read from the
 * environment and never sent to the browser. The base URL is derived from the
 * incoming request so it works in dev and in the pm2 deployment alike. Reads
 * are forced uncached because the data is request-specific.
 */
export async function getServerClient() {
  // Talk to the API service directly server-side (skips the Next proxy hop).
  // Falls back to the same-origin host (which Next rewrites to the API) if no
  // explicit internal URL is configured.
  let baseUrl = process.env.INTERNAL_API_URL;
  if (!baseUrl) {
    const h = await headers();
    const host = h.get("host") ?? "localhost:8080";
    const proto = h.get("x-forwarded-proto") ?? "http";
    baseUrl = `${proto}://${host}`;
  }
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API_KEY is not set");

  return createKanbanClient({
    baseUrl,
    apiKey,
    fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
  });
}
