const path = require("node:path");
const fs = require("node:fs");

// Single source of truth for secrets: apps/web/.env.local (gitignored).
function loadEnvLocal() {
  const file = path.join(__dirname, "apps/web/.env.local");
  const env = {};
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return env;
}

const local = loadEnvLocal();
const API_KEY = process.env.API_KEY || local.API_KEY;
const ISSUE_KEY_PREFIX = process.env.ISSUE_KEY_PREFIX || local.ISSUE_KEY_PREFIX || "TASK";
const DATABASE_PATH = process.env.DATABASE_PATH || path.join(__dirname, "data", "kanban.db");
const API_PORT = "8001";
const WEB_PORT = "8080";

module.exports = {
  apps: [
    {
      // Hono API — runs under Bun for bun:sqlite. Internal-only (8001).
      name: "vibe-kanban-api",
      cwd: __dirname,
      interpreter: "/home/undownding/.bun/bin/bun",
      script: "./packages/server/src/index.ts",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      env: {
        NODE_ENV: "production",
        PORT: API_PORT,
        API_KEY,
        ISSUE_KEY_PREFIX,
        DATABASE_PATH,
      },
    },
    {
      // Next.js UI — runs on Node (Tailwind/PostCSS). Public on 8080, proxies
      // /api and /openapi.json to the API service.
      name: "vibe-kanban-web",
      cwd: path.join(__dirname, "apps/web"),
      script: "./node_modules/next/dist/bin/next",
      args: `start -H 0.0.0.0 -p ${WEB_PORT}`,
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      env: {
        NODE_ENV: "production",
        PORT: WEB_PORT,
        API_KEY,
        API_ORIGIN: `http://localhost:${API_PORT}`,
        INTERNAL_API_URL: `http://localhost:${API_PORT}`,
      },
    },
  ],
};
