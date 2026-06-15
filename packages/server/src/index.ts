import { createApp } from "./app.ts";
import { openDb } from "./db/index.ts";
import { loadConfig } from "./config.ts";

const config = loadConfig();
const db = openDb(config.databasePath);
const app = createApp(db, config);

const server = Bun.serve({
  port: config.port,
  fetch: app.fetch,
});

console.log(`Vibe Kanban API listening on http://localhost:${server.port}`);
console.log(`  Swagger UI: http://localhost:${server.port}/api/ui`);
console.log(`  OpenAPI:    http://localhost:${server.port}/openapi.json`);
