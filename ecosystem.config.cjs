const path = require("node:path");

// Run the unified app (Next.js serving the Hono API) under the Bun runtime,
// because the API uses bun:sqlite which is only available with `bun --bun`.
module.exports = {
  apps: [
    {
      name: "vibe-kanban",
      cwd: path.join(__dirname, "apps/web"),
      // pm2 invokes: bun --bun ./node_modules/next/dist/bin/next start -p 8080
      interpreter: "/home/undownding/.bun/bin/bun",
      interpreter_args: "--bun",
      script: "./node_modules/next/dist/bin/next",
      args: "start -p 8080",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      env: {
        NODE_ENV: "production",
        PORT: "8080",
        // API_KEY (and other secrets) are loaded from apps/web/.env.local by
        // Next.js — intentionally not set here so no secret lives in the repo.
        // Persist the sqlite db at the repo root, independent of cwd.
        DATABASE_PATH: process.env.DATABASE_PATH || path.join(__dirname, "data", "kanban.db"),
      },
    },
  ],
};
