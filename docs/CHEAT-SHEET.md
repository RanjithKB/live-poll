# Live Poll cheat sheet

Everything you need during the workshop, on one page.

## Start the app

| Where | Do this | Then open |
| --- | --- | --- |
| Codespaces | Reopen your codespace, run `bun run dev` | The tab for port 5173 (**Ports** tab if it did not open) |
| Lab PC | Open the workshop folder in a terminal, run `bun run dev` | http://localhost:5173 |

Stop the app: click the terminal, press **Ctrl+C**.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the API (port 3000) and the page (port 5173). Reloads on every save |
| `bun run db:push` | Creates or updates the tables to match `server/src/db/schema.ts` |
| `bun run db:seed` | Adds a sample poll if there are none |
| `bun run db:setup` | Both of the above |
| `bun server/src/db/playground.ts` | Runs your test queries and prints the results |
| `bun install` | Downloads packages. Run it after every `git checkout` |

**See the database (Codespaces):** **PostgreSQL** icon (elephant) in the left bar → **Add Connection** → server `localhost`, port `5432`, user `postgres`, password `postgres`, database `poll`. Then right-click **poll** → **New Query**, write SQL, click **Run**.

**Lab PC rule:** stop `bun run dev` before `db:push`, `db:seed`, `db:setup` or the playground. The lab PC database allows one program at a time, and will tell you if you forget.

## Catch up to a checkpoint

```bash
# Ctrl+C to stop the app, then:
git add -A && git commit -m "My work"   # optional: keep your work
git checkout step-3-crud                # the checkpoint you need
bun install                             # packages differ between checkpoints
bun run db:setup                        # from step 2 on
bun run dev
```

| Branch | Ends with |
| --- | --- |
| `step-0-start` | Starting point |
| `step-1-setup` | API status on the page, hello by name |
| `step-2-database` | Tables, queries, API: list, get, create, vote |
| `step-3-crud` | Full CRUD on the page |
| `step-4-realtime` | Live updates, "watching" count |
| `step-5-bonus` | OpenAPI + Swagger UI, Docker |

## Where things live

| File | Holds |
| --- | --- |
| `server/src/app.ts` | The Hono app, middleware, small routes |
| `server/src/routes.ts` | Poll routes: `GET`, `POST`, `PATCH`, `DELETE`, live stream |
| `server/src/polls.ts` | Every database query (Create, Read, Update, Delete) |
| `server/src/db/schema.ts` | The tables |
| `server/src/events.ts` | Who is watching which poll (live updates) |
| `server/requests.http` | Ready-made API requests (click **Send Request**) |
| `web/src/App.tsx` | The page: list view or poll view |
| `web/src/lib/api.ts` | Functions that call the API |
| `web/src/components/` | `CreatePoll`, `PollList`, `PollView`, and `ui/` building blocks |
| `web/src/lib/useLivePoll.ts` | The live connection |

## The API

| Method and path | Does |
| --- | --- |
| `GET /api/polls` | List polls |
| `GET /api/polls/1` | One poll with vote counts |
| `POST /api/polls` | Create: `{ "question": "...", "options": ["A", "B"] }` |
| `PATCH /api/polls/1` | Update: `{ "question": "..." }` |
| `DELETE /api/polls/1` | Delete |
| `POST /api/options/1/vote` | Vote for option 1 |
| `GET /api/polls/1/stream` | Live events (Server-Sent Events) |

Open any `GET` in the browser: http://localhost:5173/api/polls

## Code patterns

**A Hono route** (server)

```ts
pollRoutes.get("/polls/:id{[0-9]+}", async (c) => {
  const id = Number(c.req.param("id"));   // from the path
  const body = await c.req.json();         // from the request body (POST, PATCH)
  return c.json({ id }, 200);              // answer with JSON and a status code
});
```

**Drizzle queries** (server, in `polls.ts`)

```ts
await db.select().from(polls).where(eq(polls.id, id));                 // read
await db.insert(polls).values({ question }).returning();               // create
await db.update(polls).set({ question }).where(eq(polls.id, id));      // update
await db.delete(polls).where(eq(polls.id, id));                        // delete
```

**Check input with Zod** (server)

```ts
const result = NewPoll.safeParse(await c.req.json());
if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
```

**Read data with React Query** (page)

```tsx
const { data, isPending, error } = useQuery({ queryKey: ["polls"], queryFn: api.listPolls });
```

**Change data with React Query** (page)

```tsx
const create = useMutation({
  mutationFn: () => api.createPoll(question, options),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["polls"] }), // refetch the list
});
// later: create.mutate()
```

**Listen to live events** (page)

```ts
const source = new EventSource(`/api/polls/${id}/stream`);
source.addEventListener("update", (e) => console.log(JSON.parse(e.data)));
```

## Tailwind classes you will use

`p-4` padding · `mt-4` margin top · `gap-2` space between · `flex` side by side · `text-sm` / `text-3xl` size · `font-bold` · `text-slate-500` grey text · `bg-emerald-500` green background · `rounded-md` round corners · `w-40` width

## When something goes wrong

| You see | Do this |
| --- | --- |
| Page is blank or shows an error | Look at the terminal running `bun run dev` for the red error |
| Codespaces page shows "HTTP ERROR 502" while `bun run dev` is running | **Ports** tab → right-click port 5173 → **Stop Forwarding Port**, then **Forward a Port** → 5173, and open it again |
| `relation "polls" does not exist` | Stop the app, run `bun run db:setup`, start again |
| "The database is in use by another program" | Stop `bun run dev` (Ctrl+C) first, then run your command |
| `Port 3000 is in use` | Another terminal is running the app: close it |
| Live dot stays grey | Refresh the page |
| Codespace stopped after a break | Reopen it, run `bun run dev`. Your code and data are kept |
| Poll ids jump (1, then 34) | Normal for the lab PC database after a restart |
| Totally lost | Catch up to the checkpoint (above) |
