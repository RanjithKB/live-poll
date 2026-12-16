# Live Poll from scratch

A beginner's guide to every part of the workshop app, in the order it is built.

## 1. The big picture

Live Poll lets anyone create, edit and delete polls, vote, and watch the bars move in every open browser at the same moment. It is four programs talking in a chain, all written in TypeScript.

```
The page talks only to Vite; only the API talks to the database

  Browser          ──►  Vite dev server  ──►  Hono API on Bun  ──►  Postgres
  React page            port 5173             port 3000             PGlite or a server
  web/src          ◄──  forwards /api    ◄──  server/src       ◄──  3 tables

  ──►  request: a vote, a new poll, or a read
  ◄──  reply; for an open poll the API keeps pushing new counts down the same path (SSE)
```

Requests run left to right and replies come back the same way. The browser never reaches the database directly: every change goes through the API's checks.

| Part | What it does | Runs on | Folder |
| --- | --- | --- | --- |
| React page | Shows polls, sends changes | The browser, port 5173 | `web/` |
| Vite dev server | Serves the page, forwards `/api` calls | Your PC or Codespace, port 5173 | `web/vite.config.ts` |
| Hono API | Checks requests, talks to the database, pushes live updates | Bun, port 3000 | `server/` |
| Postgres | Stores polls, options and votes | PGlite in `server/data`, or a real server | `server/src/db/` |

### How one vote travels

1. A student clicks **Bun** on a poll. React sends `POST /api/options/3/vote`.
2. Vite sees the path starts with `/api` and forwards it to Hono on port 3000.
3. Hono matches the route. `{[0-9]+}` makes sure the id is a number.
4. `polls.ts` inserts one row into the `votes` table, then reads the new counts.
5. Hono replies to the voter with the new counts, and publishes an `update` event.
6. Every other browser with that poll open receives the event on its live connection. React redraws the bars.

### What gets built when

| Session | Branch at the end | Adds |
| --- | --- | --- |
| Start | `step-0-start` | Empty Hono server, blank React page, ready-made UI pieces |
| Day 1 AM | `step-1-setup` | JSON routes, logger, the page showing the API status |
| Day 1 PM | `step-2-database` | Tables, queries, API: list, get, create, vote |
| Day 2 AM | `step-3-crud` | The page: list, open, vote, create, edit, delete |
| Day 2 PM | `step-4-realtime` | Live updates with Server-Sent Events |
| Bonus | `step-5-bonus` (= `main`) | OpenAPI contract and Swagger UI, Docker |

## 2. Bun from scratch

Bun is one program that runs JavaScript and TypeScript outside the browser. It replaces four tools you would otherwise install and connect yourself.

A browser can run JavaScript, but a server needs something on the computer to run it. For years that was Node.js. Bun does the same job, and adds the extras built in.

| Job | Old way | With Bun |
| --- | --- | --- |
| Run a JavaScript file | `node app.js` | `bun app.js` |
| Run a TypeScript file | Install `ts-node` or compile with `tsc` first | `bun app.ts`, nothing to set up |
| Install packages | `npm install` | `bun install` (much faster) |
| Restart when code changes | Install `nodemon` | `bun --watch app.ts` |
| Run a web server | Install Express | `export default { fetch }` in a file |

### Why it suits a workshop

- **One install.** Lab PCs need only Bun. No Node, no npm, no Postgres.
- **TypeScript just runs.** Students never see a compile step.
- **Fast installs.** `bun install` downloads all of this project's packages in about a minute.

### The Bun commands you will use

| Command | What it does |
| --- | --- |
| `bun install` | Reads `package.json`, downloads every package into `node_modules` |
| `bun run dev` | Runs the script named `dev` in `package.json` |
| `bun src/index.ts` | Runs one TypeScript file directly |
| `bun --watch src/index.ts` | Runs it, and restarts on every save |
| `bun --version` | Shows the installed version (this project uses 1.4) |

Install Bun on Windows: `powershell -c "irm bun.sh/install.ps1 | iex"`. In Codespaces it is already installed.

## 3. Project layout

The project is one folder holding two smaller projects: `server` (the API) and `web` (the React page). This setup is called a monorepo with workspaces.

```
live-poll/
  package.json          the root: lists the two workspaces, holds the main scripts
  bun.lock              exact package versions, so every PC installs the same ones
  server/               the API (Hono + Drizzle)
    src/app.ts          the Hono app
    src/routes.ts       poll routes
    src/polls.ts        every database query
    src/events.ts       who is watching which poll
    src/db/             schema, connection, seed, playground
    drizzle.config.ts   settings for db:push
    requests.http       ready-made API requests
    data/               the PGlite database (lab PC only, not in git)
  web/                  the React page (Vite + Tailwind)
    src/App.tsx         list view or poll view
    src/lib/api.ts      functions that call the API
    src/components/     CreatePoll, PollList, PollView, ui/
  docs/                 cheat sheet, workshop script, this guide
  .devcontainer/        Codespaces setup
```

### What a workspace gives you

- **One install.** `bun install` at the root installs packages for both projects into one `node_modules`.
- **One command.** `bun run dev` starts both projects' `dev` scripts side by side.
- **Same packages on every branch.** All checkpoints share one package list, so nobody reinstalls when switching.

### The scripts in the root package.json

| Script | What it runs |
| --- | --- |
| `bun run dev` | Starts the API and the page, both reloading on save |
| `bun run db:push` | Creates or updates the tables to match `schema.ts` |
| `bun run db:seed` | Adds one sample poll if there are none |
| `bun run db:setup` | `db:push`, then `db:seed` |
| `bun run build` | Builds the page into `web/dist` for production |
| `bun run typecheck` | Checks types in both projects without running them |

## 4. The server with Hono

Hono is a small web framework: you list routes, and for each route you write a function that takes a request and returns a response. It plays the role Express plays in older tutorials, but uses the browser's own `Request` and `Response` objects.

### server/src/index.ts: start the server

```ts
const port = Number(process.env.PORT ?? 3000);
export default { port, fetch: app.fetch, idleTimeout: 60 };
```

That is the whole server. When Bun runs a file whose default export has a `fetch` function, Bun starts a web server and calls `fetch` for every request. `idleTimeout: 60` is added on Day 2 PM: it keeps live connections open longer than Bun's 10-second default.

### server/src/app.ts: the app

```ts
export const app = new Hono();
app.use(logger());
app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
app.get("/api/hello/:name", (c) => c.json({ message: `Hello ${c.req.param("name")}` }));
app.route("/api", pollRoutes);
```

- `app.use(logger())` is middleware: it runs for every request and prints lines like `--> GET /api/polls 200 20ms`.
- `app.get(path, handler)` adds a route. The handler gets `c`, the context, which holds the request and has helpers such as `c.json()`.
- `:name` is a path parameter, read with `c.req.param("name")`.
- `app.route("/api", pollRoutes)` mounts every poll route from `routes.ts` under `/api`.

### The poll routes (server/src/routes.ts)

| Method and path | CRUD | What it does |
| --- | --- | --- |
| `GET /api/polls` | Read | Lists all polls, newest first |
| `GET /api/polls/:id` | Read | One poll with its vote counts |
| `POST /api/polls` | Create | Creates a poll from a question and 2 to 6 options |
| `POST /api/options/:id/vote` | Create | Adds one vote |
| `PATCH /api/polls/:id` | Update | Changes the question |
| `DELETE /api/polls/:id` | Delete | Deletes the poll, its options and its votes |
| `GET /api/polls/:id/stream` | Live | The live connection (section 9) |

Each path writes the id as `:id{[0-9]+}`: the route only matches numbers, so `/api/polls/abc` is a 404 without any extra code. Every handler has the same shape: read the input, call a function from `polls.ts`, answer with `c.json(data, status)`.

### Hot reload

`bun --watch src/index.ts` restarts the server on every save. Change the health message, save, refresh `/api/health`: the new text is there within a second.

## 5. The database: Postgres, PGlite and Drizzle

The app stores everything in Postgres, in three tables. Drizzle lets you describe those tables in TypeScript and query them with type checking.

### Postgres or PGlite: chosen automatically

`server/src/db/connect.ts` (a provided file) looks for an environment variable called `DATABASE_URL`.

| `DATABASE_URL` | Database used | Where |
| --- | --- | --- |
| Set | A real Postgres server | Codespaces (`localhost:5432`), Docker |
| Not set | PGlite: real Postgres compiled to WebAssembly, running inside Bun | The folder `server/data`, on lab PCs |

The SQL and the Drizzle code are identical either way. This is why lab PCs need nothing but Bun.

**One program at a time on PGlite.** Two programs opening the `server/data` folder at once corrupt it. The provided `server/src/db/guard.ts` stops the second one with the message "The database is in use by another program". Stop `bun run dev` before `db:push`, `db:seed` or the playground on a lab PC. Real Postgres in Codespaces has no such limit.

### The three tables (server/src/db/schema.ts)

| Table | Columns | Linked to |
| --- | --- | --- |
| `polls` | `id`, `question`, `created_at` | — |
| `options` | `id`, `poll_id`, `label` | `poll_id` → `polls.id` |
| `votes` | `id`, `option_id`, `created_at` | `option_id` → `options.id` |

Each vote is one row, so a count of rows gives the result. `onDelete: "cascade"` means deleting a poll also deletes its options and their votes, which keeps Delete to one line of code.

### db:push: from TypeScript to tables

`bun run db:push` reads `schema.ts`, looks at the database, and runs whatever SQL makes the two match: `CREATE TABLE` the first time, `ALTER TABLE` after a change. Run it again with nothing changed and it says `No changes detected`.

Production teams usually save each change as a migration file instead, so every server applies the same steps in the same order. For learning, `db:push` keeps the focus on the tables themselves.

### Connecting (server/src/db/index.ts)

```ts
export const db = connect(schema);
```

One `db` object for the whole app. Every query imports it.

### Trying queries

- `bun server/src/db/playground.ts` runs a few queries and prints the results. Change a query and run it again.
- `bun run db:seed` adds a sample poll to an empty database. It is safe to run twice.
- `bun run --cwd server db:studio` opens Drizzle Studio, a browser view of the tables (needs internet).
- Clean start on a lab PC: stop the app, delete `server/data`, run `bun run db:setup`.

## 6. CRUD queries in polls.ts

Every database call in the app lives in one file, `server/src/polls.ts`. Routes call these functions and never write queries themselves, which keeps routes short and the database code in one place.

| Function | CRUD | Does | Returns |
| --- | --- | --- | --- |
| `listPolls()` | Read | All polls, newest first | An array of polls |
| `getPoll(id)` | Read | One poll and the votes per option | The poll with its options, or `null` |
| `createPoll(question, labels)` | Create | Saves a poll and its options together | The new poll |
| `vote(optionId)` | Create | Adds one row to `votes` | The poll id, or `null` |
| `updatePoll(id, question)` | Update | Changes the question | The updated poll, or `null` |
| `deletePoll(id)` | Delete | Removes the poll (options and votes follow) | `true` if something was deleted |

### The four Drizzle shapes

```ts
await db.select().from(polls).where(eq(polls.id, id));                  // Read
await db.insert(polls).values({ question }).returning();                // Create
await db.update(polls).set({ question }).where(eq(polls.id, id));       // Update
await db.delete(polls).where(eq(polls.id, id));                         // Delete
```

`.returning()` hands back the rows that were written, so we know the new `id` or whether anything matched.

### Counting votes in one query

```ts
db.select({ id: options.id, label: options.label, votes: count(votes.id) })
  .from(options)
  .leftJoin(votes, eq(votes.optionId, options.id))
  .where(eq(options.pollId, id))
  .groupBy(options.id)
  .orderBy(options.id);
```

Read it like SQL: take the options of this poll, attach each one's votes, group by option, count. The join is a LEFT JOIN so an option with zero votes still appears, with a count of 0. A plain JOIN would drop it, and the bar would vanish.

### Why createPoll uses a transaction

```ts
return db.transaction(async (tx) => {
  const [poll] = await tx.insert(polls).values({ question }).returning();
  await tx.insert(options).values(labels.map((label) => ({ pollId: poll.id, label })));
  return poll;
});
```

Creating a poll takes two inserts. Without a transaction, a failure in the second would leave a poll with no options. Inside a transaction, either both inserts are saved or neither is.

## 7. Checking input with Zod

The API must not trust what it receives. Zod describes what valid data looks like and checks it.

```ts
const NewPoll = z.object({
  question: z.string().trim().min(3).max(200),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(6),
});

const result = NewPoll.safeParse(await c.req.json());
if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
```

This says: a question of 3 to 200 characters, and 2 to 6 options of 1 to 80 characters each. `safeParse` never throws: it returns either the clean data (`result.data`) or the problems. `z.prettifyError` turns the problems into a readable message, for example:

```
✖ Too small: expected array to have >=2 items
  → at options
```

The page shows that message in red under the form. `PATCH` uses a second schema, `EditPoll`, with just the question.

## 8. The page: Vite, React, React Query, Tailwind

The page is a React app. Vite serves it during development, React Query talks to the API, and Tailwind styles it with classes written straight in the markup.

### Vite: the dev server

Vite turns the `.tsx` files into something the browser understands, and reloads the page the instant you save. Two settings in `web/vite.config.ts` matter:

- `proxy: { "/api": "http://localhost:3000" }`: any request to `/api/...` is forwarded to the Bun server. The browser only ever talks to port 5173, so there are no CORS errors.
- `allowedHosts: [".app.github.dev"]`: lets the page open on Codespaces web addresses.

### App.tsx: a tiny router

The open poll lives in the part of the address after `#`, for example `localhost:5173/#/poll/3`. With no `#/poll/...` the page shows the create form and the poll list. With one, it shows that poll. Poll links can be shared, and the browser's back button works.

### web/src/lib/api.ts: calling the API

One `request` function does the fetch, reads the JSON, and throws an `Error` with the server's message on a 4xx or 5xx reply. Then one line per API call:

| Function | Request |
| --- | --- |
| `api.listPolls()` | `GET /api/polls` |
| `api.getPoll(id)` | `GET /api/polls/:id` |
| `api.createPoll(question, options)` | `POST /api/polls` |
| `api.vote(optionId)` | `POST /api/options/:id/vote` |
| `api.updatePoll(id, question)` | `PATCH /api/polls/:id` |
| `api.deletePoll(id)` | `DELETE /api/polls/:id` |

The `Poll` and `PollSummary` types describe what the server sends, so the editor autocompletes `poll.options` and `option.votes`.

### React Query: reading with useQuery

```ts
const { data, isPending, error } = useQuery({ queryKey: ["polls"], queryFn: api.listPolls });
```

`queryKey` is the name of this data in the cache. React Query fetches it once, stores it, and hands back `isPending` and `error` for the loading and error states. `main.tsx` creates one `QueryClient` for the whole app.

### Changing data with useMutation

After a change, the cached data must be updated. The app uses both ways:

| Where | After success | Why |
| --- | --- | --- |
| `CreatePoll.tsx` | `invalidateQueries(["polls"])`: marks the list stale, so it refetches | The new poll must appear in the list |
| `PollView.tsx` vote | `setQueryData(["poll", id], updated)`: writes the reply into the cache | The server already replied with the new counts |
| `PollView.tsx` edit | Both: the new poll into the cache, and the list refetched | The list shows the question too |
| `PollView.tsx` delete | `invalidateQueries(["polls"])`, then back to the list | The poll must disappear from the list |

### The components

| File | Shows |
| --- | --- |
| `components/CreatePoll.tsx` | The form: question, 2 to 6 options, Create |
| `components/PollList.tsx` | All polls as clickable rows |
| `components/PollView.tsx` | One poll: vote buttons and bars, Edit, Delete, live status |
| `components/ui/button.tsx`, `card.tsx`, `input.tsx` | Small building blocks, provided in the starter |

### Tailwind and shadcn/ui

Tailwind gives one class per style: `rounded-md` rounds corners, `bg-slate-900` sets a dark background, `p-6` adds padding. `web/src/index.css` is a single line: `@import "tailwindcss";`.

The files in `components/ui/` follow the shadcn/ui style: components you copy into your project instead of installing, so you own and can change the code. `lib/utils.ts` holds `cn()`, which merges Tailwind classes so a later class wins.

## 9. Real-time with Server-Sent Events

Each open poll page keeps one HTTP request open, and the server writes a new message down it whenever the poll changes. This is Server-Sent Events (SSE).

### Three ways to get live data

| Way | How it works | Trade-off |
| --- | --- | --- |
| Polling | The page asks "anything new?" every few seconds | Simple, but slow to update and wasteful |
| Server-Sent Events | The page opens one request; the server keeps writing to it | One direction only (server to page); plain HTTP; reconnects on its own |
| WebSockets | A two-way channel | Needed for chat or games; more to set up |

Changes flow one way, from server to pages, so SSE fits. Votes and edits still go up as normal requests.

### What travels on the wire

An SSE reply is plain text. Each message is an event name and a line of data, ended by a blank line:

```
event: update
data: {"id":1,"question":"Which part...","options":[...]}

event: viewers
data: 3

: ping
```

See it live: `curl -N localhost:3000/api/polls/1/stream`, then vote in the browser.

### The events

| Event | Sent when | The page |
| --- | --- | --- |
| `update` | On connect, and after a vote or an edit | Writes the poll into the cache, so the bars and title redraw |
| `deleted` | After a delete | Shows "This poll was deleted" |
| `viewers` | Someone opens or leaves the poll | Shows "3 watching" |

### server/src/events.ts: who is listening

A map from poll id to the listeners watching it. `subscribe(pollId, listener)` adds one and returns a function that removes it. `publish(pollId, event, data)` calls every listener of that poll.

With two servers, each would have its own map, so a vote on server A would never reach watchers on server B. The real-world fix is Postgres LISTEN/NOTIFY or Redis.

### The stream route

1. Look up the poll; answer 404 if it does not exist.
2. `streamSSE` opens the stream and sends the current counts as the first `update`.
3. Subscribe to the poll; every published event is written to this stream.
4. When the tab closes, `onAbort` unsubscribes.
5. Every 15 seconds, write a `: ping` comment so proxies do not close a quiet connection.

The vote, `PATCH` and `DELETE` routes each call `publish` after saving.

### web/src/lib/useLivePoll.ts: the page side

```ts
const source = new EventSource(`/api/polls/${id}/stream`);
source.addEventListener("update", (e) => {
  queryClient.setQueryData(["poll", id], JSON.parse(e.data));
});
```

`EventSource` is built into every browser and reconnects by itself. Each `update` is written into the same React Query cache entry that `PollView` already reads, so the drawing code did not change at all to become live. The hook returns `connected` (the green "Live" dot), `deleted` and `viewers`.

## 10. Bonus: OpenAPI, Docker and Codespaces

These are demos at the end of Day 2, on the `step-5-bonus` branch. Students do not type them.

### OpenAPI contract and Swagger UI

The same API, written contract first with `@hono/zod-openapi`. Each route first declares its method, path, input and every possible response (`createRoute`), then gets its handler. Hono checks every request against the contract before the handler runs, so handlers hold only the logic.

The schemas in `server/src/schemas.ts` then produce:

- `/api/doc`: the contract as an OpenAPI JSON document. Other tools generate API clients from it in any language.
- `/api/ui`: Swagger UI, a page that lists every route and lets you send real requests.

The page needs no change: the API's answers are the same.

### Docker

`docker compose up --build`, then open http://localhost:3000. There is no Vite here: one Bun server serves both the API and the built page.

The `Dockerfile`, step by step:

1. Start from the official Bun image.
2. Copy only the package lists, then run `bun install`.
3. Copy the rest of the code and run `bun run build`.
4. On start: `drizzle-kit push` creates the tables, then the server starts with `NODE_ENV=production`.

Step 2 comes before step 3 on purpose. Docker caches each step, and package lists change far less often than code, so a code change rebuilds in seconds. `docker-compose.yml` adds Postgres with a health check and starts the app only once the database answers.

### Codespaces (.devcontainer/)

`devcontainer.json` tells GitHub how to build each student's machine. `.devcontainer/docker-compose.yml` starts two containers: `app` (the code, Node, Bun, VS Code in the browser) and `db` (Postgres 16, at `localhost:5432`).

- `DATABASE_URL` is set, so the app uses real Postgres instead of PGlite.
- `updateContentCommand: bun install` installs packages before the editor opens.
- Ports 5173 and 3000 are forwarded; 5173 opens in a browser tab.
- The database is kept in a volume, so it survives the Codespace stopping.

## 11. Running it, problems and glossary

### Run it

| Where | Commands | Open |
| --- | --- | --- |
| Codespaces | `bun run dev` (from step 2: `bun run db:setup` once) | The tab that opens for port 5173 |
| Lab PC (Bun only) | `bun run dev` (from step 2: `bun run db:setup` once, with the app stopped) | http://localhost:5173 |
| Docker (bonus) | `docker compose up --build` | http://localhost:3000 |

### Common problems

| Problem | Fix |
| --- | --- |
| `bun: command not found` | Use Codespaces, or install Bun (section 2) |
| Port 3000 or 5173 in use | Close the other terminal running `bun run dev` |
| Codespaces page shows "HTTP ERROR 502" while `bun run dev` is running | **Ports** tab → right-click port 5173 → **Stop Forwarding Port**, then **Forward a Port** → 5173, and open it again |
| `relation "polls" does not exist` | Run `bun run db:setup` |
| "The database is in use by another program" | Stop `bun run dev`, run the command, start again |
| Want an empty database | Lab PC: delete `server/data`. Then `bun run db:setup` |
| Student is lost | Catch up: `git checkout step-N-...`, `bun install`, then `bun run db:setup` |
| Live dot stays grey | Refresh the page |
| Poll ids jump (1, then 34) | Normal for PGlite after a restart: Postgres reserves ids in batches |

### Glossary

| Word | Meaning |
| --- | --- |
| API | The set of web addresses a program answers, and what each returns |
| Route | One method and path, such as `GET /api/polls`, plus the code that answers it |
| Handler | The function that runs for a route |
| Middleware | Code that runs for every request, such as the logger |
| JSON | The text format the API sends and receives |
| CRUD | Create, Read, Update, Delete: the four things you do with stored data |
| Proxy | A server that forwards requests; Vite forwards `/api` to Bun |
| CORS | The browser rule that blocks calls to another port or site; the proxy avoids it |
| ORM | A library that turns code into database queries; Drizzle is one |
| db:push | Makes the database tables match `schema.ts` |
| Seed | Sample data added to an empty database |
| Transaction | A group of database changes saved all together or not at all |
| Foreign key | A column that points at a row in another table |
| Validation | Checking input before using it; Zod does it here |
| Cache | A saved copy of data, so it does not have to be fetched again |
| SSE | Server-Sent Events: the server pushes messages down one open request |
| Pub/sub | Publish/subscribe: senders publish events, subscribers receive them |
| OpenAPI | A standard JSON format that describes an API (bonus) |
| Container | A packaged, ready-to-run setup of an operating system and programs (bonus) |
