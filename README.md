# Live Poll

A small real-time poll app, built step by step in a 2-day workshop.
Create a poll, share the link, and watch votes come in live.

**Stack:** Bun · Hono · Postgres + Drizzle · OpenAPI · React + React Query · Tailwind + shadcn/ui · Server-Sent Events · Docker

## Start (pick one)

**A. GitHub Codespaces (recommended, nothing to install)**
Click **Code → Codespaces → Create codespace**. Wait for it to finish, then:

```bash
bun run db:setup   # create tables + a sample poll
bun run dev        # web on :5173, API on :3000
```

**B. Your own PC / lab PC**
Install [Bun](https://bun.sh) only. No Postgres needed: without `DATABASE_URL` the app uses
PGlite (real Postgres compiled to WebAssembly) in `server/data`.

```bash
bun install
bun run db:setup
bun run dev
```

**C. Docker (production-style)**
`docker compose up --build`, then open http://localhost:3000

## Checkpoints

Fell behind? Jump to the start of any session. Your changes are saved first.

| Session | Branch | What it adds |
|---|---|---|
| Day 1 AM | `step-1-setup` | Bun, Hono, Vite, React, Tailwind talking to each other |
| Day 1 PM | `step-2-database` | Drizzle schema, migrations, queries |
| Day 2 AM | `step-3-api` | OpenAPI contract, Swagger UI, typed client, React Query UI |
| Day 2 PM | `step-4-realtime` | Live updates with SSE, Docker |

```bash
git stash            # keep your work aside
git checkout step-3-api
bun run db:setup
```

All branches share the same dependencies, so one `bun install` at the start is enough.

## Useful commands

| Command | Does |
|---|---|
| `bun run dev` | Start web + API with hot reload |
| `bun run db:setup` | Apply migrations and add a sample poll |
| `bun run --cwd server db:generate` | Create a migration after changing `schema.ts` |
| `bun run --cwd server db:studio` | Browse the database in the browser |
| `bun run typecheck` | Type-check server and web |

API docs: http://localhost:5173/api/ui (Swagger UI) · contract: `/api/doc`

## Project layout

```
server/src/
  index.ts        Bun server entry
  app.ts          Hono app, OpenAPI doc, Swagger UI
  routes.ts       API routes (contract + handlers), SSE stream
  schemas.ts      Zod schemas = the API contract
  polls.ts        Database queries (the only place with Drizzle calls)
  events.ts       In-memory pub/sub for live updates
  db/             schema, connection, migrate, seed, playground
web/src/
  lib/api.ts      Typed API client (hono/client)
  lib/useLivePoll.ts  SSE hook feeding React Query
  components/     PollList, CreatePoll, PollView, ui/ (shadcn-style)
```
