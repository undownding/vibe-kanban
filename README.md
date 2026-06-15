# Vibe Kanban

A JIRA-style kanban app built with **Bun + Hono + OpenAPI + bun:sqlite** for the API and a **Next.js 16** UI. Issues use JIRA-style keys (`TASK-1`), support comments and a change history.

## Features

- **Board UI** — JIRA-style grouped list: issues under collapsible status sections; click a row for the detail page. Create/edit issues, change status, add/delete comments, view history. Built with Next.js + Tailwind; the API key stays server-side (Server Components + Server Actions).
- **Issues** — full CRUD with JIRA-style keys (`<PREFIX>-<n>`, prefix configurable), markdown body, optional URLs, and a kanban `status` (`todo`, `in_progress`, `in_review`, `blocked`, `wait_for_merge`, `done`).
- **Comments** — nested under issues; same fields as issues but `title` is optional. Cascade-deleted with their issue.
- **History** — per-issue audit log: title/status changes record before→after values; body changes record only that they happened (timestamp). Cascade-deleted with the issue.
- **Auth** — single system-level API key (no login/registration yet), sent as `Authorization: Bearer <key>` or `x-api-key`.
- **OpenAPI** — spec served at `/openapi.json`, Swagger UI at `/api/ui`, with documented security schemes.
- **Typed client** — `@vibe-kanban/client` wraps Hono RPC (`hc`) for end-to-end type safety.
- **Tests** — e2e tests via `bun test` against an in-memory sqlite db.

## Tech stack

| Layer | Choice |
| --- | --- |
| API runtime | Bun (`bun:sqlite`) |
| API framework | Hono + `@hono/zod-openapi` |
| UI | Next.js 16 + Tailwind CSS v4 (Node runtime) |
| Client | Hono RPC (`hc`) |
| Process manager | pm2 |

> **Architecture:** the API runs as a standalone **Bun** service (needs `bun:sqlite`); the Next.js UI runs on **Node** (needs Tailwind/PostCSS) and proxies `/api` + `/openapi.json` to the API, so the browser sees one origin. They cannot share one process because `bun --bun next` and Turbopack's PostCSS worker are incompatible.

## Project structure

```
packages/
  server/   @vibe-kanban/server — Hono + zod-openapi + bun:sqlite (createApp factory, AppType, Bun.serve)
  client/   @vibe-kanban/client — createKanbanClient wrapping hc<AppType>
apps/
  web/      Next.js 16 UI (Tailwind) — board + detail pages, proxies /api to the Bun service
ecosystem.config.cjs   pm2 config (two apps: vibe-kanban-api on :8001, vibe-kanban-web on :8080)
```

## Getting started

```bash
bun install

# configure the required API key
cp .env.example apps/web/.env.local
# edit apps/web/.env.local and set API_KEY (generate one with: openssl rand -hex 24)
```

### Develop

Run the two services in separate terminals:

```bash
bun run api            # Bun: Hono API on http://localhost:8001
bun run web:dev        # Node: Next.js UI on http://localhost:8080 (proxies /api to :8001)
```

Open http://localhost:8080. Both read `API_KEY` (and `INTERNAL_API_URL`) from `apps/web/.env.local`.

### Test

```bash
bun test               # e2e tests, in-memory sqlite
```

## Build & deploy (pm2)

Deployed with pm2 as two apps — `vibe-kanban-api` (Bun, port **8001**) and `vibe-kanban-web` (Node/Next.js, port **8080**, public).

```bash
bun run build          # next build (Node)
bun run deploy         # build + pm2 startOrReload + pm2 save
```

`ecosystem.config.cjs` reads `API_KEY` from `apps/web/.env.local` (no secret in the repo), injects it into both apps, and persists the sqlite db at `./data/kanban.db`.

Helper scripts: `bun run pm2:logs`, `bun run pm2:stop`, `bun run pm2:delete`.

## Configuration

Set via environment / `apps/web/.env.local`:

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `API_KEY` | **yes** | — | System API key for all data routes. Both services fail to start without it. |
| `ISSUE_KEY_PREFIX` | no | `TASK` | Issue key prefix, e.g. `TASK-1`. |
| `DATABASE_PATH` | no | `./data/kanban.db` | sqlite file path for the API service (`:memory:` for ephemeral). |
| `PORT` | no | `3001` | Port for the API service (`bun run api` sets `8001`). |
| `INTERNAL_API_URL` | no | same-origin | Where the Next.js server reaches the API (e.g. `http://localhost:8001`). |
| `API_ORIGIN` | no | `http://localhost:8001` | Upstream the Next.js `/api` rewrite proxies to. |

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

Out of scope so far: login/registration & multi-user, and issue assignment.
