# Vibe Kanban

A JIRA-style kanban backend built with **Bun + Hono + OpenAPI + bun:sqlite**, served through a **Next.js 16** app, with a fully typed RPC client. Issues use JIRA-style keys (`TASK-1`), support comments and a change history, and the whole thing deploys as a single app.

## Features

- **Issues** — full CRUD with JIRA-style keys (`<PREFIX>-<n>`, prefix configurable), markdown body, optional URLs, and a kanban `status` (`todo`, `in_progress`, `blocked`, `wait_for_merge`, `done`).
- **Comments** — nested under issues; same fields as issues but `title` is optional. Cascade-deleted with their issue.
- **History** — per-issue audit log: title/status changes record before→after values; body changes record only that they happened (timestamp). Cascade-deleted with the issue.
- **Auth** — single system-level API key (no login/registration yet), sent as `Authorization: Bearer <key>` or `x-api-key`.
- **OpenAPI** — spec served at `/openapi.json`, Swagger UI at `/api/ui`, with documented security schemes.
- **Typed client** — `@vibe-kanban/client` wraps Hono RPC (`hc`) for end-to-end type safety.
- **Tests** — e2e tests via `bun test` against an in-memory sqlite db.

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Bun |
| API framework | Hono + `@hono/zod-openapi` |
| Database | `bun:sqlite` |
| Frontend host | Next.js 16 (mounts the Hono app via `hono/vercel`) |
| Client | Hono RPC (`hc`) |
| Process manager | pm2 |

> **Note:** `bun:sqlite` is only available in the Bun runtime, so the Next.js app must be run with `bun --bun next ...`.

## Project structure

```
packages/
  server/   @vibe-kanban/server — Hono + zod-openapi + bun:sqlite (createApp factory, AppType)
  client/   @vibe-kanban/client — createKanbanClient wrapping hc<AppType>
apps/
  web/      Next.js 16 — mounts the Hono backend at /api/[[...route]]
ecosystem.config.cjs   pm2 deployment config
```

## Getting started

```bash
bun install

# configure the required API key
cp .env.example apps/web/.env.local
# edit apps/web/.env.local and set API_KEY (generate one with: openssl rand -hex 24)
```

### Develop

```bash
bun run web:dev        # Next.js dev server (http://localhost:3000), API under /api
```

### Test

```bash
bun test               # e2e tests, in-memory sqlite
```

### Run the API standalone (without Next.js)

```bash
API_KEY=<key> bun run server   # Bun.serve on PORT (default 3001)
```

## Build & deploy (pm2)

The unified app (Next.js serving the Hono API) is deployed with pm2 on port **8080**.

```bash
bun run build          # next build
bun run deploy         # build + pm2 startOrReload + pm2 save
```

`ecosystem.config.cjs` runs `bun --bun next start -p 8080` and persists the sqlite db at `./data/kanban.db`. The `API_KEY` is **not** in the pm2 config — it is loaded from `apps/web/.env.local` by Next.js.

Helper scripts: `bun run pm2:logs`, `bun run pm2:stop`, `bun run pm2:delete`.

## Configuration

Set via environment / `apps/web/.env.local`:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `API_KEY` | **yes** | — | System API key for all data routes. App fails to start without it. |
| `ISSUE_KEY_PREFIX` | no | `TASK` | Issue key prefix, e.g. `TASK-1`. |
| `DATABASE_PATH` | no | `./data/kanban.db` | sqlite file path (`:memory:` for ephemeral). |
| `PORT` | no | `3001` (standalone) | Port for the standalone server. |

## API

All data routes require auth. Base path: `/api`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/issues` | List issues (filter `?status=`, `?limit=`, `?offset=`) |
| `POST` | `/api/issues` | Create an issue |
| `GET` | `/api/issues/{key}` | Get an issue |
| `PATCH` | `/api/issues/{key}` | Update an issue |
| `DELETE` | `/api/issues/{key}` | Delete an issue (cascades comments + history) |
| `GET` | `/api/issues/{key}/history` | Issue change history (oldest first) |
| `GET` | `/api/issues/{key}/comments` | List comments |
| `POST` | `/api/issues/{key}/comments` | Add a comment |
| `PATCH` | `/api/issues/{key}/comments/{id}` | Update a comment |
| `DELETE` | `/api/issues/{key}/comments/{id}` | Delete a comment |
| `GET` | `/api/health` | Health check (public) |
| `GET` | `/openapi.json` | OpenAPI spec (public) |
| `GET` | `/api/ui` | Swagger UI |

Example:

```bash
KEY=<your-api-key>
curl -X POST http://localhost:8080/api/issues \
  -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"title":"Set up CI","body":"## Steps\n- thing","status":"todo"}'
```

## Typed client

```ts
import { createKanbanClient } from "@vibe-kanban/client";

const client = createKanbanClient({ baseUrl: "http://localhost:8080", apiKey: process.env.API_KEY! });

const res = await client.api.issues.$post({ json: { title: "Hello" } });
const issue = await res.json();
```

## Roadmap

Out of scope in this stage: login/registration & multi-user, issue assignment, and the full Next.js kanban UI (currently a placeholder page + mounted backend).
