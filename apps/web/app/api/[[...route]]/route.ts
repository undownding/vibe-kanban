import { handle } from "hono/vercel";
import { createApp } from "@vibe-kanban/server";
import { openDb } from "@vibe-kanban/server/db";
import { loadConfig } from "@vibe-kanban/server/config";

// Must run on the Node-compatible runtime under `bun --bun`, where bun:sqlite
// is available. Force dynamic so the db is never created during build.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let handler: ((req: Request) => Response | Promise<Response>) | undefined;

/** Lazily build the Hono app (and open the db) on first request. */
function getHandler() {
  if (!handler) {
    const config = loadConfig();
    const db = openDb(config.databasePath);
    handler = handle(createApp(db, config));
  }
  return handler;
}

const route = (req: Request) => getHandler()(req);

export const GET = route;
export const POST = route;
export const PATCH = route;
export const PUT = route;
export const DELETE = route;
export const OPTIONS = route;
