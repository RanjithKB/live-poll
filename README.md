# Live Poll

A small real-time poll app, built step by step in a 2-day workshop.
Create a poll, vote, edit or delete it, and watch the votes change live in every browser.

**Stack:** Bun · Hono · Postgres + Drizzle · React + React Query · Tailwind · Server-Sent Events
**Bonus (demo only):** OpenAPI + Swagger UI · Docker

## Start

**A. GitHub Codespaces (recommended, nothing to install)**

1. Open **[https://codespaces.new/RanjithKB/live-poll?ref=step-0-start](https://codespaces.new/RanjithKB/live-poll?ref=step-0-start)** and click **Create codespace**. It opens on the workshop's starting point, `step-0-start`, with packages installed. Wait for it to open (a few minutes the first time).
2. In the terminal at the bottom, start the app:

```bash
bun run dev
```

(Created the codespace from the **Code** button instead? It opens on `main`, the finished app. Run `git checkout step-0-start` and `bun install` first.)

3. A browser tab opens for port 5173. That is your app.

**B. Lab PC (only Bun installed)**

Copy the workshop folder from the shared drive (it already has its packages), then:

```bash
git checkout step-0-start
bun install        # packages differ between checkpoints
bun run dev
```

Open http://localhost:5173. On a lab PC the database is PGlite, a real Postgres stored in the `server/data` folder: nothing else to install.

## Checkpoints

Each branch is the end of one session. Fell behind? Save your work and jump to the checkpoint.

| Session | Branch | You build |
| --- | --- | --- |
| Start | `step-0-start` | (starting point) |
| Day 1 AM | `step-1-setup` | Hono routes, React page talking to the API |
| Day 1 PM | `step-2-database` | Tables, queries, API routes (Create, Read) |
| Day 2 AM | `step-3-crud` | The page: list, open, vote, create, edit, delete |
| Day 2 PM | `step-4-realtime` | Live updates with Server-Sent Events |
| Bonus | `step-5-bonus` (= `main`) | OpenAPI contract, Swagger UI, Docker |

```bash
# Stop the app first (Ctrl+C), then:
git add -A && git commit -m "My work"   # keeps your work in git (optional)
git checkout step-2-database
bun install        # packages differ between checkpoints
bun run db:setup                        # from step 2 on: create tables + a sample poll
bun run dev
```

## Docs

- [Cheat sheet](docs/CHEAT-SHEET.md): commands, code patterns, fixes. Also as [HTML](docs/CHEAT-SHEET.html).
- [Live Poll from scratch](docs/LIVE-POLL-FROM-SCRATCH.md): how every part works. Also as [HTML](docs/LIVE-POLL-FROM-SCRATCH.html).
- [Workshop script](docs/WORKSHOP-SCRIPT.md): the trainer's hour-by-hour type-along. Also as [HTML](docs/WORKSHOP-SCRIPT.html).
