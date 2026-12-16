# Workshop script: hour by hour

The trainer's plan for the 2-day workshop at MITE, Dec 21–22, 2026: what to say, what to type, and what everyone should see after each step.

Times assume 9:30–12:30 and 1:30–4:30 each day, with a 15-minute tea break in each half. Shift them if the college timetable differs.

## How to use this script

- **Every step is one commit on GitHub.** The code under **Type** is exactly that commit's change, so what you rehearse is exactly what is in the repo. On GitHub, open the branch's commit list to see the same change with colours.
- **New files** are shown whole. **Changed files** are shown as a diff: type the lines starting with `+`, delete the lines starting with `-`, and leave the others as they are.
- **You type; students type along.** Keep your editor zoomed (Ctrl + = twice) and go one block at a time. Say what a line does before you type it, not after.
- **Every step ends with a Check** that everyone can see in the browser or terminal. Wait for most hands to go up before moving on. Student helpers walk the rows.
- **Exercises** (marked as such) are for students to try alone first. The code shown is the solution: reveal it at the end.

### Rehearsal on your own PC

Work through each session in order on a fresh copy:

```bash
git checkout step-0-start        # or the start of the session you are rehearsing
bun install                      # packages differ between checkpoints
bun run dev
```

Type every step from this script. When a session is done, compare with the checkpoint: `git diff step-1-setup` should show nothing (or only your own comments).

### The catch-up routine (start of every session)

Say: "Everyone, let's all start from the same code." Students who are behind, or whose code is broken, run:

```bash
# Ctrl+C to stop the app, then:
git add -A && git commit -m "My work"   # optional: keeps their work in git
git checkout step-1-setup               # the checkpoint for the session that just ended
bun install                             # packages differ between checkpoints
bun run db:setup                        # from step 2 on
bun run dev
```

### Before Day 1

- [ ] Your own Codespace on `main` is open and `bun run dev` is running. In the **Ports** tab, right-click port 5173 → **Port visibility → Public**, and put that address on a slide as a QR code. This is the live demo.
- [ ] A second Codespace (or your laptop) on `step-0-start` for typing along.
- [ ] A slide with the student link as a QR code: https://codespaces.new/RanjithKB/live-poll?ref=step-0-start
- [ ] This script open on a second screen or printed.
- [ ] The cheat sheet (`docs/CHEAT-SHEET.html`) printed or shared, one per student pair.
- [ ] Lab fallback: the workshop folder, with `node_modules`, on the shared drive.

## Day 1 morning: tooling (9:30–12:30)

**Goal:** everyone's page shows "The API is up". Checkpoint: `step-1-setup`.

| Time | What happens |
| --- | --- |
| 9:30–9:35 | Students start creating their Codespace (it builds while you talk) |
| 9:35–10:00 | Welcome. Live demo of the finished app: students vote from their phones |
| 10:00–10:20 | Tour of the tools and the project. Everyone on `step-0-start`, `bun run dev` |
| 10:20–10:35 | 1.1 Health check route |
| 10:35–10:50 | 1.2 Logger middleware, and `bun --watch` |
| 10:50–11:05 | Tea break |
| 11:05–11:45 | 1.3 API status on the page with React Query, then a Tailwind change |
| 11:45–12:20 | Exercise 1.4: greet by name |
| 12:20–12:30 | Recap. Catch-up to `step-1-setup` |

### 9:30 Start the Codespaces, then the demo

Put up the student link as a QR code: https://codespaces.new/RanjithKB/live-poll?ref=step-0-start

Say: "Open this link and click **Create codespace**. It takes a few minutes, so leave it building while I show you what we are making."

Show the finished app on the projector. Put up the QR code; students vote on their phones and the bars move live. Point at the "watching" count. Say: "By tomorrow evening you will have built all of this."

### 10:00 Tour and first run

Say, with the architecture diagram on screen (see `LIVE-POLL-FROM-SCRATCH`, section 1): browser → Vite → Hono on Bun → Postgres. One sentence for each of Bun, Hono, React, Tailwind. Mention two more that arrive on Day 1 afternoon: Drizzle (talks to the database) and Zod (checks the data people send us).

Everyone types in the Codespace terminal:

```bash
bun run dev
```

The link already opened the codespace on `step-0-start`. If a student's terminal prompt shows `main` (they used the **Code** button), they run `git checkout step-0-start` and `bun install` first.

Walk through the starter: `server/src/index.ts` (the whole server is one object), `server/src/app.ts` (one route), `web/src/App.tsx` (one heading), `web/src/components/ui/` (ready-made building blocks they own).

**Check:** the 5173 tab shows "Live Poll". http://localhost:5173/api shows "Hello from Hono!".

### 10:20 Step 1.1: health check route

Say: "An API answers with data, not pages. JSON is the format. A route is a method, a path, and a function that returns a response."

**Type:**

Change `server/src/app.ts`:

```diff
 // The Hono app: every API route will live here.
 export const app = new Hono();
 
-app.get("/api", (c) => c.text("Hello from Hono!"));
+// A route = a method + a path + a function that returns a response.
+app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
```

**Check:** open `/api/health` in the browser: `{"ok":true,"time":"..."}`.

### 10:35 Step 1.2: log every request

Say: "Middleware runs for every request, before the route. The logger prints each request in the terminal."

**Type:**

Change `server/src/app.ts`:

```diff
 import { Hono } from "hono";
+import { logger } from "hono/logger";
 
 // The Hono app: every API route will live here.
 export const app = new Hono();
 
+// Middleware: runs for every request and prints it in the terminal.
+app.use(logger());
+
 // A route = a method + a path + a function that returns a response.
 app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
```

**Check:** refresh `/api/health` and watch the terminal print `<-- GET /api/health` and `--> GET /api/health 200`.

Demo `bun --watch`: change `ok: true` to `ok: "yes"`, save, refresh. The server restarted by itself. Change it back.

### 11:05 Step 1.3: the API status on the page

Say: "React Query fetches data for a component, keeps it in a cache, and tells us when it is loading or has failed. We set it up once in `main.tsx`."

**Type:**

Change `web/src/App.tsx`:

```diff
+import { useQuery } from "@tanstack/react-query";
+import { Card, CardTitle } from "@/components/ui/card";
+
 export default function App() {
+  // useQuery: fetch the data, cache it, and tell us when it is loading or failed.
+  const health = useQuery({
+    queryKey: ["health"],
+    queryFn: () => fetch("/api/health").then((res) => res.json()),
+  });
+
   return (
     <main className="mx-auto max-w-2xl space-y-6 p-6">
       <h1 className="text-3xl font-bold">Live Poll</h1>
-      <p className="text-slate-500">Votes will appear here, live. Let's build it.</p>
+      <Card>
+        <CardTitle>API status</CardTitle>
+        {health.isPending && <p className="text-slate-500">Checking...</p>}
+        {health.error && <p className="text-red-600">The API is down</p>}
+        {health.data && <p className="text-emerald-600">The API is up · {health.data.time}</p>}
+      </Card>
     </main>
   );
 }
```

Change `web/src/main.tsx`:

```diff
 import { StrictMode } from "react";
 import { createRoot } from "react-dom/client";
+import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
 import App from "./App";
 import "./index.css";
 
+// React Query keeps a cache of data from the server, shared by every component.
+const queryClient = new QueryClient();
+
 createRoot(document.getElementById("root")!).render(
   <StrictMode>
-    <App />
+    <QueryClientProvider client={queryClient}>
+      <App />
+    </QueryClientProvider>
   </StrictMode>,
 );
```

**Check:** the page shows a card "The API is up · <time>". Stop the server in the terminal (Ctrl+C) and refresh: "The API is down". Start it again.

Tailwind demo: in `App.tsx`, change `text-3xl` to `text-5xl` and `text-emerald-600` to `text-blue-600`. Save: the page updates without a refresh. Change them back.

### 11:45 Exercise 1.4: greet by name

Give the task: "Add a route `GET /api/hello/:name` that answers `{ "message": "Hello <name>" }`. Then add a card with a text box: typing a name shows the greeting." Hint: `c.req.param("name")`, and a query key that includes the name.

**Solution:**

Change `server/src/app.ts`:

```diff
 
 // A route = a method + a path + a function that returns a response.
 app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
+
+// ":name" is a path parameter: /api/hello/Asha gives name = "Asha".
+app.get("/api/hello/:name", (c) => c.json({ message: `Hello ${c.req.param("name")}` }));
```

Change `web/src/App.tsx`:

```diff
+import { useState } from "react";
 import { useQuery } from "@tanstack/react-query";
 import { Card, CardTitle } from "@/components/ui/card";
+import { Input } from "@/components/ui/input";
 
 export default function App() {
   // useQuery: fetch the data, cache it, and tell us when it is loading or failed.
…
     queryFn: () => fetch("/api/health").then((res) => res.json()),
   });
 
+  // The query key includes the name, so each name is fetched (and cached) once.
+  const [name, setName] = useState("");
+  const hello = useQuery({
+    queryKey: ["hello", name],
+    queryFn: () => fetch(`/api/hello/${name}`).then((res) => res.json()),
+    enabled: name !== "", // do not fetch until there is a name
+  });
+
   return (
     <main className="mx-auto max-w-2xl space-y-6 p-6">
       <h1 className="text-3xl font-bold">Live Poll</h1>
…
         {health.error && <p className="text-red-600">The API is down</p>}
         {health.data && <p className="text-emerald-600">The API is up · {health.data.time}</p>}
       </Card>
+      <Card>
+        <CardTitle>Say hello</CardTitle>
+        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
+        {hello.data && <p className="mt-3 text-lg">{hello.data.message}</p>}
+      </Card>
     </main>
   );
 }
```

**Check:** typing "Asha" shows "Hello Asha".

### 12:20 Recap

Three things to remember: a route is method + path + function; middleware runs for every request; `useQuery` fetches and caches. Run the catch-up routine to `step-1-setup`.

## Day 1 afternoon: the database (1:30–4:30)

**Goal:** polls are stored in Postgres, and the API can list, get, create and vote. Checkpoint: `step-2-database`.

| Time | What happens |
| --- | --- |
| 1:30–1:50 | Concepts: tables, rows, ids, foreign keys. Real Postgres vs PGlite |
| 1:50–2:15 | 2.1 Describe the tables, create them with `db:push` |
| 2:15–2:25 | 2.2 Connect to the database |
| 2:25–2:50 | 2.3 Read polls, try them in the playground |
| 2:50–3:05 | 2.4 Create polls in a transaction, seed a sample poll |
| 3:05–3:20 | Tea break |
| 3:20–3:55 | 2.5 API routes: list, get, create |
| 3:55–4:20 | Exercise 2.6: vote |
| 4:20–4:30 | Recap. Catch-up to `step-2-database` |

### 1:30 Concepts

Draw three tables on the board: `polls` (id, question), `options` (id, poll_id, label), `votes` (id, option_id). Ask: "Why does a vote point at an option, not store a number?" (Every vote is a row, so counting rows gives the result, and nobody overwrites anybody's vote.)

Say: "In Codespaces we have a real Postgres server. On a lab PC we use PGlite: the same Postgres, stored in a folder. Our code is identical for both." Show `server/src/db/connect.ts` and `guard.ts` briefly: provided files, no typing.

### 1:50 Step 2.1: describe the tables

Say: "Drizzle lets us write tables in TypeScript. `db:push` compares this file with the database and creates or changes the tables to match."

**Type:**

New file `server/drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL;

// Read by `bun run db:push`, which creates or updates the tables to match schema.ts.
// DATABASE_URL set (Codespaces, Docker): a real Postgres server.
// Not set (lab PC): PGlite, Postgres stored in the server/data folder.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  ...(url ? { dbCredentials: { url } } : { driver: "pglite", dbCredentials: { url: "./data" } }),
});
```

New file `server/src/db/schema.ts`:

```ts
import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Each table is plain TypeScript. Drizzle turns it into SQL tables and into types.

export const polls = pgTable("polls", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const options = pgTable("options", {
  id: serial("id").primaryKey(),
  pollId: integer("poll_id")
    .notNull()
    .references(() => polls.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  optionId: integer("option_id")
    .notNull()
    .references(() => options.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

Then in the terminal (Ctrl+C first on a lab PC):

```bash
bun run db:push
```

**Check:** the terminal prints `Changes applied`. Run it again: `No changes detected`.

### 2:15 Step 2.2: connect to the database

Say: "One `db` object for the whole app. `connect()` picks real Postgres or PGlite for us."

**Type:**

New file `server/src/db/index.ts`:

```ts
import { connect } from "./connect";
import * as schema from "./schema";

// The database connection, used by every query in the app.
// connect() picks real Postgres (Codespaces) or PGlite (lab PC).
export const db = connect(schema);
```

**Check:** nothing to see yet; no red errors in the terminal.

### 2:25 Step 2.3: read polls

Say: "All database code lives in `polls.ts`. Routes will call these functions and never write queries themselves." Read the `getPoll` query like SQL: options of this poll, attach votes, group, count. Ask: "Why LEFT JOIN?" (An option with no votes must still appear, with 0.)

**Type:**

New file `server/src/db/playground.ts`:

```ts
// Run with: bun server/src/db/playground.ts
// A scratch file: try queries, change them, run again.
import { getPoll, listPolls } from "../polls";

const all = await listPolls();
console.log("All polls:", all);

if (all[0]) {
  console.log("First poll with vote counts:", await getPoll(all[0].id));
}

process.exit(0);
```

New file `server/src/polls.ts`:

```ts
import { count, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { options, polls, votes } from "./db/schema";

// All database work lives in this file. Routes call these functions;
// they never write queries themselves.

// READ: all polls, newest first.
export async function listPolls() {
  return db.select().from(polls).orderBy(desc(polls.createdAt));
}

// READ: one poll with the vote count of each option, or null if it does not exist.
export async function getPoll(id: number) {
  const [poll] = await db.select().from(polls).where(eq(polls.id, id));
  if (!poll) return null;

  // LEFT JOIN keeps options with no votes yet (their count is 0).
  const results = await db
    .select({ id: options.id, label: options.label, votes: count(votes.id) })
    .from(options)
    .leftJoin(votes, eq(votes.optionId, options.id))
    .where(eq(options.pollId, id))
    .groupBy(options.id)
    .orderBy(options.id);

  return { ...poll, options: results };
}
```

Run it (lab PC: stop the app first):

```bash
bun server/src/db/playground.ts
```

**Check:** `All polls: []`. Empty, because we have not created any yet.

### 2:50 Step 2.4: create polls

Say: "Creating a poll is two inserts: the poll, then its options. A transaction makes them one unit: both saved, or neither."

**Type:**

New file `server/src/db/seed.ts`:

```ts
import { createPoll, listPolls } from "../polls";

// Adds one sample poll, only if there are none, so it is safe to run twice.
if ((await listPolls()).length === 0) {
  await createPoll("Which part of the stack are you most excited about?", [
    "Bun", "Hono", "Drizzle", "React Query", "Server-Sent Events",
  ]);
  console.log("Seeded one poll.");
} else {
  console.log("Polls already exist, nothing to seed.");
}
process.exit(0);
```

Change `server/src/polls.ts`:

```diff
 
   return { ...poll, options: results };
 }
+
+// CREATE: a poll and its options.
+// The transaction saves both or neither: never a poll without options.
+export async function createPoll(question: string, labels: string[]) {
+  return db.transaction(async (tx) => {
+    const [poll] = await tx.insert(polls).values({ question }).returning();
+    await tx.insert(options).values(labels.map((label) => ({ pollId: poll.id, label })));
+    return poll;
+  });
+}
```

Run:

```bash
bun run db:seed
bun server/src/db/playground.ts
```

**Check:** "Seeded one poll." and the playground prints the poll with five options, each with `votes: 0`.

### 3:20 Step 2.5: API routes

Say: "Now the browser can reach the database through routes. `{[0-9]+}` means the id must be a number."

**Introduce Zod (5 minutes, before typing).** Say: "TypeScript checks our code while we write it, but it is gone when the app runs. Anyone can send our API `{ "question": 42 }`. Zod checks the real data at runtime. TypeScript checks your code, Zod checks your users' data." Put the four pieces on the board:

| Piece | What it does |
| --- | --- |
| `z.object({ ... })` | Describes the shape we expect: a question of 3 to 200 letters, 2 to 6 options. `trim()` drops spaces at the ends |
| `NewPoll.safeParse(body)` | Checks the data. Never throws: returns success or failure |
| `z.prettifyError(result.error)` | Turns the failure into a readable message, which we send back with status 400 |
| `result.data` | The checked data, already typed. No need to write the type twice |

**Type:**

New file `server/requests.http`:

```http
# Try the API from VS Code: install the "REST Client" extension
# (Codespaces has it), then click "Send Request" above a request.

### List all polls
GET http://localhost:3000/api/polls

### One poll with its vote counts
GET http://localhost:3000/api/polls/1

### Create a poll
POST http://localhost:3000/api/polls
Content-Type: application/json

{ "question": "Tabs or spaces?", "options": ["Tabs", "Spaces"] }

### A bad poll: only one option, so the answer is 400
POST http://localhost:3000/api/polls
Content-Type: application/json

{ "question": "Tabs or spaces?", "options": ["Tabs"] }
```

Change `server/src/app.ts`:

```diff
 import { Hono } from "hono";
 import { logger } from "hono/logger";
+import { pollRoutes } from "./routes";
 
 // The Hono app: every API route will live here.
 export const app = new Hono();
…
 
 // ":name" is a path parameter: /api/hello/Asha gives name = "Asha".
 app.get("/api/hello/:name", (c) => c.json({ message: `Hello ${c.req.param("name")}` }));
+
+// All poll routes, under /api: /api/polls, /api/polls/1, ...
+app.route("/api", pollRoutes);
```

New file `server/src/routes.ts`:

```ts
import { Hono } from "hono";
import { z } from "zod";
import { createPoll, getPoll, listPolls } from "./polls";

export const pollRoutes = new Hono();

// What a new poll must look like. Zod checks the data and explains what is wrong.
const NewPoll = z.object({
  question: z.string().trim().min(3).max(200),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(6),
});

// READ all
pollRoutes.get("/polls", async (c) => {
  return c.json(await listPolls());
});

// READ one. {[0-9]+} means ":id" only matches numbers: /polls/abc is a 404.
pollRoutes.get("/polls/:id{[0-9]+}", async (c) => {
  const poll = await getPoll(Number(c.req.param("id")));
  if (!poll) return c.json({ error: "Poll not found" }, 404);
  return c.json(poll);
});

// CREATE
pollRoutes.post("/polls", async (c) => {
  const result = NewPoll.safeParse(await c.req.json());
  if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);

  const poll = await createPoll(result.data.question, result.data.options);
  return c.json(await getPoll(poll.id), 201);
});
```

**Check:** `bun run dev`, then open `/api/polls` and `/api/polls/1` in the browser. In VS Code, open `server/requests.http`, click **Send Request** above "Create a poll" (201), then above "A bad poll" (400 with a clear message).

### 3:55 Exercise 2.6: vote

Give the task: "Write `vote(optionId)` in `polls.ts`: find the option, insert a vote, return the poll id (or `null`). Then add `POST /api/options/:id/vote` answering with the poll and its new counts." Hint: copy the shape of `getPoll` and the create route.

**Solution:**

Change `server/requests.http`:

```diff
 Content-Type: application/json
 
 { "question": "Tabs or spaces?", "options": ["Tabs"] }
+
+### Vote for option 1
+POST http://localhost:3000/api/options/1/vote
```

Change `server/src/polls.ts`:

```diff
     return poll;
   });
 }
+
+// CREATE: one vote. Returns the poll id, or null if the option does not exist.
+export async function vote(optionId: number) {
+  const [option] = await db.select().from(options).where(eq(options.id, optionId));
+  if (!option) return null;
+  await db.insert(votes).values({ optionId });
+  return option.pollId;
+}
```

Change `server/src/routes.ts`:

```diff
 import { Hono } from "hono";
 import { z } from "zod";
-import { createPoll, getPoll, listPolls } from "./polls";
+import { createPoll, getPoll, listPolls, vote } from "./polls";
 
 export const pollRoutes = new Hono();
 
…
   const poll = await createPoll(result.data.question, result.data.options);
   return c.json(await getPoll(poll.id), 201);
 });
+
+// CREATE a vote for one option. Answers with the poll and its new counts.
+pollRoutes.post("/options/:id{[0-9]+}/vote", async (c) => {
+  const pollId = await vote(Number(c.req.param("id")));
+  if (pollId === null) return c.json({ error: "Option not found" }, 404);
+  return c.json(await getPoll(pollId));
+});
```

**Check:** send "Vote for option 1" a few times: the first option's `votes` goes up. Change the URL to `/api/options/999/vote` and send it: 404.

**Tip: test with curl.** REST Client is installed in Codespaces; on a lab PC without it, or as a second way, open another terminal (**+**) while `bun run dev` keeps running:

```bash
curl -X POST localhost:3000/api/options/1/vote     # vote: 200 and the poll with new counts
curl localhost:3000/api/polls/1                     # read the counts back
curl -X POST localhost:3000/api/options/999/vote   # missing option: 404
```

On a lab PC in Windows PowerShell, type `curl.exe` instead of `curl` (there, `curl` is a different command). No option 1? Ids keep counting up: take an option id from `curl localhost:3000/api/polls/1`. Tell students why the address bar cannot test this: it always sends GET, and voting changes data, so it is POST.

**Look inside the database (Codespaces, about 10 minutes, if time allows).** Students often ask "can we see the tables, like MySQL Workbench or SSMS?" Yes: the Codespace runs a real PostgreSQL server, and Microsoft's **PostgreSQL** extension is already installed.

1. Click the **PostgreSQL** icon (an elephant) in the left bar, then **Add Connection** (**+**).
2. Fill in: server `localhost`, port `5432`, authentication **Password**, user `postgres`, password `postgres`, database `poll`. Click **Connect**.
3. Open **localhost → Databases → poll → Schemas → public → Tables**: `polls`, `options`, `votes`. Right-click a table → **Select Top 1000** to see its rows.
4. Right-click **poll** → **New Query**, type the query below, then click **Run** (▶) at the top of the editor.

```sql
-- The vote counts of poll 1: the same query getPoll builds with Drizzle
select o.label, count(v.id) as votes
from options o
left join votes v on v.option_id = o.id
where o.poll_id = 1
group by o.id, o.label
order by o.id;
```

Vote once with REST Client, run the query again: the count goes up. Say: "Drizzle writes this SQL for us. Same database, two ways to reach it."

Lab PC: PGlite has no server to connect to; use the playground (`bun server/src/db/playground.ts`) instead.

### 4:20 Recap

CRUD so far: Create (poll, vote) and Read (list, one). Tomorrow: the page, Update and Delete, then live updates. Catch-up to `step-2-database`.

Before they leave, say (and leave it on the last slide): "Don't delete your Codespace: your code and your polls are saved in it. It stops by itself. Tomorrow, open it from **github.com/codespaces**. Don't click the workshop link again: that makes a new, empty Codespace."

## Day 2 morning: CRUD on the page (9:30–12:30)

**Goal:** the page can list, open, vote, create, edit and delete polls. Checkpoint: `step-3-crud`.

| Time | What happens |
| --- | --- |
| 9:30–9:45 | Recap of Day 1. Everyone runs the catch-up routine to `step-2-database` |
| 9:45–10:05 | 3.1 API helper for the page |
| 10:05–10:35 | 3.2 List polls and open one |
| 10:35–10:50 | 3.3 Vote from the page |
| 10:50–11:05 | Tea break |
| 11:05–11:30 | 3.4 Create a poll from the page |
| 11:30–12:00 | 3.5 Update: edit a poll's question |
| 12:00–12:25 | Exercise 3.6: delete a poll |
| 12:25–12:30 | Recap. Catch-up to `step-3-crud` |

### 9:30 Reopen and catch up

Put up: **github.com/codespaces → open yesterday's Codespace → `bun run dev`**. Students click the Codespace from Day 1 (its name is random, e.g. "shiny space couscous"), wait for it to start, then run `bun run dev`.

- **Page shows 502:** **Ports** tab → right-click 5173 → **Stop Forwarding Port**, then forward 5173 again.
- **Clicked the link and got a new, empty Codespace,** or the old one is broken: in the new one, run the catch-up routine below. It is the same for everyone.

Then everyone who is behind or broken runs the catch-up routine to `step-2-database`:

```bash
git checkout step-2-database
bun install
bun run db:setup
bun run dev
```

**Check:** http://localhost:5173/api/polls (the 5173 tab, plus `/api/polls`) lists at least the sample poll.

### 9:45 Step 3.1: API helper

Say: "One small `request` function does fetch, JSON and errors. Then one line per API call. The types describe what the server sends."

**Type:**

New file `web/src/lib/api.ts`:

```ts
// Small helpers that call our API. Each one returns the JSON the server sends,
// and throws an Error with the server's message when something goes wrong.

export type PollSummary = { id: number; question: string; createdAt: string };
export type Option = { id: number; label: string; votes: number };
export type Poll = PollSummary & { options: Option[] };

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export const api = {
  listPolls: () => request<PollSummary[]>("/polls"),
  getPoll: (id: number) => request<Poll>(`/polls/${id}`),
  createPoll: (question: string, options: string[]) => request<Poll>("/polls", "POST", { question, options }),
  vote: (optionId: number) => request<Poll>(`/options/${optionId}/vote`, "POST"),
};
```

**Check:** no red underlines in VS Code.

### 10:05 Step 3.2: list polls and open one

Say: "The address decides what we show: `#/poll/3` opens poll 3. That makes poll links shareable."

**Type:**

Replace the whole of `web/src/App.tsx` with:

```tsx
import { useEffect, useState } from "react";
import { PollList } from "@/components/PollList";
import { PollView } from "@/components/PollView";

// The open poll lives in the address, for example localhost:5173/#/poll/3,
// so a poll link can be shared.
function readPollId() {
  const match = location.hash.match(/^#\/poll\/(\d+)$/);
  return match ? Number(match[1]) : null;
}

export default function App() {
  const [pollId, setPollId] = useState(readPollId);

  // Back/forward buttons and pasted links change the address: follow them.
  useEffect(() => {
    const onChange = () => setPollId(readPollId());
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);

  const openPoll = (id: number | null) => {
    location.hash = id ? `/poll/${id}` : "";
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Live Poll</h1>
      {pollId ? <PollView key={pollId} id={pollId} onBack={() => openPoll(null)} /> : <PollList onOpen={openPoll} />}
    </main>
  );
}
```

New file `web/src/components/PollList.tsx`:

```tsx
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";

export function PollList({ onOpen }: { onOpen: (id: number) => void }) {
  // The key ["polls"] names this data in the cache.
  const { data, isPending, error } = useQuery({ queryKey: ["polls"], queryFn: api.listPolls });

  return (
    <Card>
      <CardTitle>Polls</CardTitle>
      {isPending && <p className="text-slate-500">Loading...</p>}
      {error && <p className="text-red-600">{error.message}</p>}
      {data?.length === 0 && <p className="text-slate-500">No polls yet. Create one above.</p>}
      <ul className="space-y-2">
        {data?.map((poll) => (
          <li key={poll.id}>
            <button
              className="w-full rounded-md border border-slate-200 p-3 text-left hover:bg-slate-50"
              onClick={() => onOpen(poll.id)}
            >
              {poll.question}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

New file `web/src/components/PollView.tsx`:

```tsx
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";

export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
  const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });

  if (isPending) return <Card>Loading...</Card>;
  if (error) return <Card className="text-red-600">{error.message}</Card>;

  const total = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <Card>
      <button className="mb-4 text-sm text-slate-500 hover:underline" onClick={onBack}>Back to polls</button>
      <CardTitle>{poll.question}</CardTitle>
      <ul className="space-y-3">
        {poll.options.map((option) => {
          const percent = total ? Math.round((option.votes / total) * 100) : 0;
          return (
            <li key={option.id} className="flex items-center gap-3">
              <span className="w-40 shrink-0 font-medium">{option.label}</span>
              <div className="h-6 flex-1 overflow-hidden rounded bg-slate-100">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-20 text-right text-sm tabular-nums">{option.votes} ({percent}%)</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-slate-500">{total} {total === 1 ? "vote" : "votes"}</p>
    </Card>
  );
}
```

**Check:** the page lists the polls. Clicking one shows its bars; "Back to polls" returns. Copy the address of an open poll into a new tab: it opens the same poll.

### 10:35 Step 3.3: vote

Say: "`useQuery` reads. `useMutation` changes. The server answers a vote with the new counts, so we write them straight into the cache: no second request."

**Type:**

Change `web/src/components/PollView.tsx`:

```diff
-import { useQuery } from "@tanstack/react-query";
+import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
 import { api } from "@/lib/api";
+import { Button } from "@/components/ui/button";
 import { Card, CardTitle } from "@/components/ui/card";
 
 export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
+  const queryClient = useQueryClient();
   const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });
 
+  // useMutation: send a change to the server. The server answers a vote
+  // with the new counts, so we put them straight into the cache.
+  const vote = useMutation({
+    mutationFn: api.vote,
+    onSuccess: (updated) => queryClient.setQueryData(["poll", id], updated),
+  });
+
   if (isPending) return <Card>Loading...</Card>;
   if (error) return <Card className="text-red-600">{error.message}</Card>;
 
…
           const percent = total ? Math.round((option.votes / total) * 100) : 0;
           return (
             <li key={option.id} className="flex items-center gap-3">
-              <span className="w-40 shrink-0 font-medium">{option.label}</span>
+              <Button variant="outline" className="w-40 shrink-0" disabled={vote.isPending} onClick={() => vote.mutate(option.id)}>
+                {option.label}
+              </Button>
               <div className="h-6 flex-1 overflow-hidden rounded bg-slate-100">
                 <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${percent}%` }} />
               </div>
```

**Check:** clicking an option moves its bar.

### 11:05 Step 3.4: create a poll

Say: "After creating, the cached list is out of date. `invalidateQueries` marks it stale, so React Query refetches it."

**Type:**

Change `web/src/App.tsx`:

```diff
 import { useEffect, useState } from "react";
+import { CreatePoll } from "@/components/CreatePoll";
 import { PollList } from "@/components/PollList";
 import { PollView } from "@/components/PollView";
 
…
   return (
     <main className="mx-auto max-w-2xl space-y-6 p-6">
       <h1 className="text-3xl font-bold">Live Poll</h1>
-      {pollId ? <PollView key={pollId} id={pollId} onBack={() => openPoll(null)} /> : <PollList onOpen={openPoll} />}
+      {pollId ? (
+        <PollView key={pollId} id={pollId} onBack={() => openPoll(null)} />
+      ) : (
+        <>
+          <CreatePoll onCreated={openPoll} />
+          <PollList onOpen={openPoll} />
+        </>
+      )}
     </main>
   );
 }
```

New file `web/src/components/CreatePoll.tsx`:

```tsx
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function CreatePoll({ onCreated }: { onCreated: (id: number) => void }) {
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const create = useMutation({
    mutationFn: () => api.createPoll(question, options.filter((option) => option.trim())),
    onSuccess: (poll) => {
      queryClient.invalidateQueries({ queryKey: ["polls"] }); // the list is out of date: refetch it
      setQuestion("");
      setOptions(["", ""]);
      onCreated(poll.id);
    },
  });

  return (
    <Card>
      <CardTitle>New poll</CardTitle>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault(); // stop the browser reloading the page
          create.mutate();
        }}
      >
        <Input placeholder="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} />
        {options.map((option, i) => (
          <Input
            key={i}
            placeholder={`Option ${i + 1}`}
            value={option}
            onChange={(e) => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))}
          />
        ))}
        <div className="flex gap-2">
          {options.length < 6 && (
            <Button type="button" variant="outline" onClick={() => setOptions([...options, ""])}>Add option</Button>
          )}
          <Button type="submit" disabled={create.isPending}>Create</Button>
        </div>
        {create.error && <p className="whitespace-pre-line text-sm text-red-600">{create.error.message}</p>}
      </form>
    </Card>
  );
}
```

**Check:** create a poll with three options; the page opens it. Back: it is at the top of the list. Try one option only: the red message from Zod appears.

### 11:30 Step 3.5: update

Say: "Update is the U in CRUD. Server: one query and one `PATCH` route. Page: an Edit button that swaps the title for a form."

**Type:**

Change `server/requests.http`:

```diff
 
 ### Vote for option 1
 POST http://localhost:3000/api/options/1/vote
+
+### Change the question of poll 1
+PATCH http://localhost:3000/api/polls/1
+Content-Type: application/json
+
+{ "question": "Which tool do you like most?" }
```

Change `server/src/polls.ts`:

```diff
   await db.insert(votes).values({ optionId });
   return option.pollId;
 }
+
+// UPDATE: change a poll's question. Returns the updated poll, or null if it does not exist.
+export async function updatePoll(id: number, question: string) {
+  const [poll] = await db.update(polls).set({ question }).where(eq(polls.id, id)).returning();
+  return poll ?? null;
+}
```

Change `server/src/routes.ts`:

```diff
 import { Hono } from "hono";
 import { z } from "zod";
-import { createPoll, getPoll, listPolls, vote } from "./polls";
+import { createPoll, getPoll, listPolls, updatePoll, vote } from "./polls";
 
 export const pollRoutes = new Hono();
 
…
   if (pollId === null) return c.json({ error: "Option not found" }, 404);
   return c.json(await getPoll(pollId));
 });
+
+// What an edit must look like: just a new question.
+const EditPoll = z.object({
+  question: z.string().trim().min(3).max(200),
+});
+
+// UPDATE a poll's question.
+pollRoutes.patch("/polls/:id{[0-9]+}", async (c) => {
+  const result = EditPoll.safeParse(await c.req.json());
+  if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
+
+  const poll = await updatePoll(Number(c.req.param("id")), result.data.question);
+  if (!poll) return c.json({ error: "Poll not found" }, 404);
+  return c.json(await getPoll(poll.id));
+});
```

Change `web/src/components/PollView.tsx`:

```diff
+import { useState } from "react";
 import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
 import { api } from "@/lib/api";
 import { Button } from "@/components/ui/button";
 import { Card, CardTitle } from "@/components/ui/card";
+import { Input } from "@/components/ui/input";
 
 export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
   const queryClient = useQueryClient();
…
     onSuccess: (updated) => queryClient.setQueryData(["poll", id], updated),
   });
 
+  // Edit the question: show a form, save it, put the answer in the cache.
+  const [editing, setEditing] = useState(false);
+  const [question, setQuestion] = useState("");
+  const update = useMutation({
+    mutationFn: () => api.updatePoll(id, question),
+    onSuccess: (updated) => {
+      queryClient.setQueryData(["poll", id], updated);
+      queryClient.invalidateQueries({ queryKey: ["polls"] }); // the list shows the question too
+      setEditing(false);
+    },
+  });
+
   if (isPending) return <Card>Loading...</Card>;
   if (error) return <Card className="text-red-600">{error.message}</Card>;
 
…
   return (
     <Card>
       <button className="mb-4 text-sm text-slate-500 hover:underline" onClick={onBack}>Back to polls</button>
-      <CardTitle>{poll.question}</CardTitle>
+
+      {editing ? (
+        <form
+          className="mb-4 flex gap-2"
+          onSubmit={(e) => {
+            e.preventDefault();
+            update.mutate();
+          }}
+        >
+          <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
+          <Button type="submit" disabled={update.isPending}>Save</Button>
+          <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
+        </form>
+      ) : (
+        <div className="mb-4 flex items-start justify-between gap-2">
+          <CardTitle className="mb-0">{poll.question}</CardTitle>
+          <Button
+            variant="outline"
+            onClick={() => {
+              setQuestion(poll.question);
+              setEditing(true);
+            }}
+          >
+            Edit
+          </Button>
+        </div>
+      )}
+      {update.error && <p className="mb-4 whitespace-pre-line text-sm text-red-600">{update.error.message}</p>}
+
       <ul className="space-y-3">
         {poll.options.map((option) => {
           const percent = total ? Math.round((option.votes / total) * 100) : 0;
```

Change `web/src/lib/api.ts`:

```diff
   getPoll: (id: number) => request<Poll>(`/polls/${id}`),
   createPoll: (question: string, options: string[]) => request<Poll>("/polls", "POST", { question, options }),
   vote: (optionId: number) => request<Poll>(`/options/${optionId}/vote`, "POST"),
+  updatePoll: (id: number, question: string) => request<Poll>(`/polls/${id}`, "PATCH", { question }),
 };
```

**Check:** Edit, change the question, Save: the title changes, and the list shows the new question too.

### 12:00 Exercise 3.6: delete

Give the task: "Add `deletePoll(id)` in `polls.ts` and a `DELETE /api/polls/:id` route. Then a Delete button that asks for confirmation, deletes, and goes back to the list." Hint: the same pattern as Update; `onDelete: "cascade"` in the schema removes the options and votes for you.

**Solution:**

Change `server/requests.http`:

```diff
 Content-Type: application/json
 
 { "question": "Which tool do you like most?" }
+
+### Delete poll 2
+DELETE http://localhost:3000/api/polls/2
```

Change `server/src/polls.ts`:

```diff
   const [poll] = await db.update(polls).set({ question }).where(eq(polls.id, id)).returning();
   return poll ?? null;
 }
+
+// DELETE: remove a poll. Its options and votes go too (onDelete: "cascade").
+// Returns true if a poll was deleted.
+export async function deletePoll(id: number) {
+  const deleted = await db.delete(polls).where(eq(polls.id, id)).returning();
+  return deleted.length > 0;
+}
```

Change `server/src/routes.ts`:

```diff
 import { Hono } from "hono";
 import { z } from "zod";
-import { createPoll, getPoll, listPolls, updatePoll, vote } from "./polls";
+import { createPoll, deletePoll, getPoll, listPolls, updatePoll, vote } from "./polls";
 
 export const pollRoutes = new Hono();
 
…
   if (!poll) return c.json({ error: "Poll not found" }, 404);
   return c.json(await getPoll(poll.id));
 });
+
+// DELETE a poll, with its options and votes.
+pollRoutes.delete("/polls/:id{[0-9]+}", async (c) => {
+  const deleted = await deletePoll(Number(c.req.param("id")));
+  if (!deleted) return c.json({ error: "Poll not found" }, 404);
+  return c.json({ ok: true });
+});
```

Change `web/src/components/PollView.tsx`:

```diff
     },
   });
 
+  // Delete the poll, then go back to the list (which must refetch).
+  const remove = useMutation({
+    mutationFn: () => api.deletePoll(id),
+    onSuccess: () => {
+      queryClient.invalidateQueries({ queryKey: ["polls"] });
+      onBack();
+    },
+  });
+
   if (isPending) return <Card>Loading...</Card>;
   if (error) return <Card className="text-red-600">{error.message}</Card>;
 
…
       ) : (
         <div className="mb-4 flex items-start justify-between gap-2">
           <CardTitle className="mb-0">{poll.question}</CardTitle>
-          <Button
-            variant="outline"
-            onClick={() => {
-              setQuestion(poll.question);
-              setEditing(true);
-            }}
-          >
-            Edit
-          </Button>
+          <div className="flex shrink-0 gap-2">
+            <Button
+              variant="outline"
+              onClick={() => {
+                setQuestion(poll.question);
+                setEditing(true);
+              }}
+            >
+              Edit
+            </Button>
+            <Button
+              variant="outline"
+              disabled={remove.isPending}
+              onClick={() => {
+                if (confirm("Delete this poll and all its votes?")) remove.mutate();
+              }}
+            >
+              Delete
+            </Button>
+          </div>
         </div>
       )}
       {update.error && <p className="mb-4 whitespace-pre-line text-sm text-red-600">{update.error.message}</p>}
```

Change `web/src/lib/api.ts`:

```diff
   createPoll: (question: string, options: string[]) => request<Poll>("/polls", "POST", { question, options }),
   vote: (optionId: number) => request<Poll>(`/options/${optionId}/vote`, "POST"),
   updatePoll: (id: number, question: string) => request<Poll>(`/polls/${id}`, "PATCH", { question }),
+  deletePoll: (id: number) => request<{ ok: boolean }>(`/polls/${id}`, "DELETE"),
 };
```

**Check:** delete a poll; the page goes back and the poll is gone from the list.

### 12:25 Recap

Full CRUD: Create, Read, Update, Delete, on the server and the page. Catch-up to `step-3-crud`.

## Day 2 afternoon: real time (1:30–4:30)

**Goal:** votes, edits and deletes appear live in every open browser. Checkpoint: `step-4-realtime`.

| Time | What happens |
| --- | --- |
| 1:30–1:50 | Concept: polling vs Server-Sent Events vs WebSockets |
| 1:50–2:05 | 4.1 Pub/sub: who is watching which poll |
| 2:05–2:35 | 4.2 Stream votes with Server-Sent Events, seen with curl |
| 2:35–3:00 | 4.3 Live updates on the page |
| 3:00–3:15 | Tea break |
| 3:15–3:40 | 4.4 Push edits and deletes live too |
| 3:40–4:00 | Exercise 4.5: how many people are watching. Phone demo on students' own apps |
| 4:00–4:20 | Bonus demo (you only): OpenAPI + Swagger UI, Docker |
| 4:20–4:30 | Wrap-up and feedback |

### 1:30 Concept

Open the same poll in two tabs and vote in one: the other does not change until refreshed. Ask: "How could the server tell the other tab?" Compare: polling (ask every few seconds: slow and wasteful), Server-Sent Events (one open request, the server keeps writing: one direction, plain HTTP), WebSockets (two-way: for chat and games). Votes flow one way, so SSE fits.

### 1:50 Step 4.1: pub/sub

Say: "A map from poll id to the people watching it. `subscribe` adds a watcher, `publish` sends an event to every watcher of that poll."

**Type:**

New file `server/src/events.ts`:

```ts
// A tiny in-memory pub/sub ("publish/subscribe").
// Each open poll page subscribes to its poll. When something changes,
// we publish an event and every subscriber of that poll receives it.
// (With several servers you would use Postgres LISTEN/NOTIFY or Redis instead.)

type Listener = (event: string, data: unknown) => void;

// pollId -> the listeners watching that poll
const channels = new Map<number, Set<Listener>>();

export function subscribe(pollId: number, listener: Listener) {
  const listeners = channels.get(pollId) ?? new Set<Listener>();
  listeners.add(listener);
  channels.set(pollId, listeners);

  return function unsubscribe() {
    listeners.delete(listener);
  };
}

export function publish(pollId: number, event: string, data: unknown) {
  for (const listener of channels.get(pollId) ?? []) listener(event, data);
}
```

**Check:** nothing to see yet.

### 2:05 Step 4.2: stream with Server-Sent Events

Say: "The stream route never finishes. It sends the current counts, subscribes, and writes every event it gets. The ping every 15 seconds stops proxies from closing a quiet connection."

**Type:**

Change `server/src/index.ts`:

```diff
 console.log(`API running on http://localhost:${port}`);
 
 // Bun runs this object as a web server. No Express, no extra packages.
-export default { port, fetch: app.fetch };
+// idleTimeout: keep live (SSE) connections open longer than Bun's 10s default.
+export default { port, fetch: app.fetch, idleTimeout: 60 };
```

Change `server/src/routes.ts`:

```diff
 import { Hono } from "hono";
+import { streamSSE } from "hono/streaming";
 import { z } from "zod";
+import { publish, subscribe } from "./events";
 import { createPoll, deletePoll, getPoll, listPolls, updatePoll, vote } from "./polls";
 
 export const pollRoutes = new Hono();
…
 pollRoutes.post("/options/:id{[0-9]+}/vote", async (c) => {
   const pollId = await vote(Number(c.req.param("id")));
   if (pollId === null) return c.json({ error: "Option not found" }, 404);
-  return c.json(await getPoll(pollId));
+
+  const poll = await getPoll(pollId);
+  publish(pollId, "update", poll); // tell everyone watching this poll
+  return c.json(poll);
 });
 
 // What an edit must look like: just a new question.
…
   if (!deleted) return c.json({ error: "Poll not found" }, 404);
   return c.json({ ok: true });
 });
+
+// LIVE: Server-Sent Events. The browser keeps this request open,
+// and we write an event down it every time the poll changes.
+pollRoutes.get("/polls/:id{[0-9]+}/stream", async (c) => {
+  const id = Number(c.req.param("id"));
+  const poll = await getPoll(id);
+  if (!poll) return c.json({ error: "Poll not found" }, 404);
+
+  return streamSSE(c, async (stream) => {
+    // 1. Send the current counts straight away.
+    await stream.writeSSE({ event: "update", data: JSON.stringify(poll) });
+
+    // 2. Then forward every event published for this poll.
+    const unsubscribe = subscribe(id, (event, data) => {
+      stream.writeSSE({ event, data: JSON.stringify(data) });
+    });
+    stream.onAbort(unsubscribe); // tab closed: stop sending
+
+    // 3. Keep the connection open. A ping every 15s stops proxies from closing it.
+    while (!stream.aborted) {
+      await stream.sleep(15_000);
+      await stream.write(": ping\n\n");
+    }
+  });
+});
```

**Check:** in a second terminal (Codespaces):

```bash
curl -N localhost:3000/api/polls/1/stream
```

(On a lab PC use `curl.exe -N`.) Vote on poll 1 in the browser: a new `event: update` prints each time. Ctrl+C to stop curl.

### 2:35 Step 4.3: live updates on the page

Say: "`EventSource` is built into the browser and reconnects by itself. Each update goes into the same cache `PollView` already reads, so the drawing code does not change at all."

**Type:**

Change `web/src/components/PollView.tsx`:

```diff
 import { useState } from "react";
 import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
 import { api } from "@/lib/api";
+import { useLivePoll } from "@/lib/useLivePoll";
 import { Button } from "@/components/ui/button";
 import { Card, CardTitle } from "@/components/ui/card";
 import { Input } from "@/components/ui/input";
…
 export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
   const queryClient = useQueryClient();
   const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });
+  const { connected } = useLivePoll(id); // live updates from the server
 
   // useMutation: send a change to the server. The server answers a vote
   // with the new counts, so we put them straight into the cache.
…
           );
         })}
       </ul>
-      <p className="mt-4 text-sm text-slate-500">{total} {total === 1 ? "vote" : "votes"}</p>
+      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
+        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-300"}`} />
+        {connected ? "Live" : "Connecting..."} · {total} {total === 1 ? "vote" : "votes"}
+      </p>
     </Card>
   );
 }
```

New file `web/src/lib/useLivePoll.ts`:

```ts
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Poll } from "./api";

// Opens a live connection (Server-Sent Events) for one poll.
// Each "update" event replaces the poll in the React Query cache,
// so the page redraws with the new counts by itself.
export function useLivePoll(id: number) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // EventSource is built into every browser and reconnects by itself.
    const source = new EventSource(`/api/polls/${id}/stream`);
    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    source.addEventListener("update", (e) => {
      queryClient.setQueryData(["poll", id], JSON.parse(e.data) as Poll);
    });
    return () => source.close(); // leaving the page closes the connection
  }, [id, queryClient]);

  return { connected };
}
```

**Check:** the poll shows a green "Live" dot. Two tabs side by side: vote in one, the other moves at once. This is the moment to pause and enjoy it.

### 3:15 Step 4.4: edits and deletes live

Say: "Same idea for the other changes: publish after every update and delete."

**Type:**

Change `server/src/routes.ts`:

```diff
 
   const poll = await updatePoll(Number(c.req.param("id")), result.data.question);
   if (!poll) return c.json({ error: "Poll not found" }, 404);
-  return c.json(await getPoll(poll.id));
+
+  const detail = await getPoll(poll.id);
+  publish(poll.id, "update", detail); // everyone sees the new question
+  return c.json(detail);
 });
 
 // DELETE a poll, with its options and votes.
 pollRoutes.delete("/polls/:id{[0-9]+}", async (c) => {
-  const deleted = await deletePoll(Number(c.req.param("id")));
+  const id = Number(c.req.param("id"));
+  const deleted = await deletePoll(id);
   if (!deleted) return c.json({ error: "Poll not found" }, 404);
+
+  publish(id, "deleted", { id }); // pages showing this poll can say so
   return c.json({ ok: true });
 });
```

Change `web/src/components/PollView.tsx`:

```diff
 export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
   const queryClient = useQueryClient();
   const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });
-  const { connected } = useLivePoll(id); // live updates from the server
+  const { connected, deleted } = useLivePoll(id); // live updates from the server
 
   // useMutation: send a change to the server. The server answers a vote
   // with the new counts, so we put them straight into the cache.
…
     },
   });
 
+  if (deleted) {
+    return (
+      <Card>
+        <p className="mb-4">This poll was deleted.</p>
+        <Button variant="outline" onClick={onBack}>Back to polls</Button>
+      </Card>
+    );
+  }
   if (isPending) return <Card>Loading...</Card>;
   if (error) return <Card className="text-red-600">{error.message}</Card>;
```

Change `web/src/lib/useLivePoll.ts`:

```diff
 export function useLivePoll(id: number) {
   const queryClient = useQueryClient();
   const [connected, setConnected] = useState(false);
+  const [deleted, setDeleted] = useState(false);
 
   useEffect(() => {
     // EventSource is built into every browser and reconnects by itself.
…
     source.addEventListener("update", (e) => {
       queryClient.setQueryData(["poll", id], JSON.parse(e.data) as Poll);
     });
+    source.addEventListener("deleted", () => {
+      setDeleted(true);
+      source.close(); // nothing more will come for this poll
+      queryClient.invalidateQueries({ queryKey: ["polls"] });
+    });
     return () => source.close(); // leaving the page closes the connection
   }, [id, queryClient]);
 
-  return { connected };
+  return { connected, deleted };
 }
```

**Check:** edit the question in one tab: the other tab's title changes. Delete in one tab: the other says "This poll was deleted."

### 3:40 Exercise 4.5: how many are watching

Give the task: "Show '3 watching' under the poll. When someone subscribes or leaves, publish a `viewers` event with the number of watchers; listen for it in `useLivePoll`." Hint: `listeners.size`.

**Solution:**

Change `server/src/events.ts`:

```diff
   const listeners = channels.get(pollId) ?? new Set<Listener>();
   listeners.add(listener);
   channels.set(pollId, listeners);
+  publish(pollId, "viewers", listeners.size); // one more person watching
 
   return function unsubscribe() {
     listeners.delete(listener);
+    publish(pollId, "viewers", listeners.size); // one fewer
   };
 }
```

Change `web/src/components/PollView.tsx`:

```diff
 export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
   const queryClient = useQueryClient();
   const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });
-  const { connected, deleted } = useLivePoll(id); // live updates from the server
+  const { connected, deleted, viewers } = useLivePoll(id); // live updates from the server
 
   // useMutation: send a change to the server. The server answers a vote
   // with the new counts, so we put them straight into the cache.
…
       </ul>
       <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
         <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-300"}`} />
-        {connected ? "Live" : "Connecting..."} · {total} {total === 1 ? "vote" : "votes"}
+        {connected ? "Live" : "Connecting..."} · {total} {total === 1 ? "vote" : "votes"} · {viewers} watching
       </p>
     </Card>
   );
```

Change `web/src/lib/useLivePoll.ts`:

```diff
   const queryClient = useQueryClient();
   const [connected, setConnected] = useState(false);
   const [deleted, setDeleted] = useState(false);
+  const [viewers, setViewers] = useState(0);
 
   useEffect(() => {
     // EventSource is built into every browser and reconnects by itself.
…
     source.addEventListener("update", (e) => {
       queryClient.setQueryData(["poll", id], JSON.parse(e.data) as Poll);
     });
+    source.addEventListener("viewers", (e) => setViewers(JSON.parse(e.data)));
     source.addEventListener("deleted", () => {
       setDeleted(true);
       source.close(); // nothing more will come for this poll
…
     return () => source.close(); // leaving the page closes the connection
   }, [id, queryClient]);
 
-  return { connected, deleted };
+  return { connected, deleted, viewers };
 }
```

**Check:** open the poll in three tabs: "3 watching". Close one: "2 watching".

Phone demo on their own app: in Codespaces, **Ports** tab → right-click 5173 → **Port visibility → Public**; share the address with a neighbour, who votes from a phone.

### 4:00 Bonus demo (you type, students watch)

These are optional. Run them on your own Codespace with `git checkout step-5-bonus`, `bun install`, then `bun run dev`. Don't ask students to type them.

**5.1 OpenAPI contract and Swagger UI.** Say: "Same API, written contract first: each route declares what it accepts and returns. The contract becomes documentation and a test page." Open `/api/ui`, try `POST /api/polls` with one option and show the 400. Open `/api/doc`: other tools generate clients in any language from this.

Change `server/src/app.ts`:

```diff
-import { Hono } from "hono";
+import { OpenAPIHono } from "@hono/zod-openapi";
+import { swaggerUI } from "@hono/swagger-ui";
 import { logger } from "hono/logger";
 import { pollRoutes } from "./routes";
 
 // The Hono app: every API route will live here.
-export const app = new Hono();
+// Bonus: OpenAPIHono is Hono plus OpenAPI support.
+export const app = new OpenAPIHono();
 
 // Middleware: runs for every request and prints it in the terminal.
 app.use(logger());
…
 
 // All poll routes, under /api: /api/polls, /api/polls/1, ...
 app.route("/api", pollRoutes);
+
+// Bonus: the contract as an OpenAPI document, and Swagger UI to try it in the browser.
+app.doc("/api/doc", { openapi: "3.0.0", info: { title: "Live Poll API", version: "1.0.0" } });
+app.get("/api/ui", swaggerUI({ url: "/api/doc" }));
```

Replace the whole of `server/src/routes.ts` with:

```ts
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { streamSSE } from "hono/streaming";
import { publish, subscribe } from "./events";
import { createPoll, deletePoll, getPoll, listPolls, updatePoll, vote } from "./polls";
import { EditPoll, ErrorBody, IdParam, NewPoll, OkBody, PollDetail, PollSummary } from "./schemas";

// Bonus: the same API, written "contract first". Each route first declares
// what it accepts and returns (createRoute), then gets its handler.
// Hono checks every request against the contract before the handler runs.

const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

// JSON has no Date type: send dates as ISO text, as the contract says.
const withIsoDate = <T extends { createdAt: Date }>(row: T) => ({ ...row, createdAt: row.createdAt.toISOString() });

export const pollRoutes = new OpenAPIHono({
  // A request that breaks the contract gets a 400 with a readable message.
  defaultHook: (result, c) => {
    if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
  },
});

// READ all
pollRoutes.openapi(
  createRoute({
    method: "get",
    path: "/polls",
    tags: ["Polls"],
    summary: "List all polls, newest first",
    responses: { 200: json(z.array(PollSummary), "All polls") },
  }),
  async (c) => c.json((await listPolls()).map(withIsoDate), 200),
);

// READ one
pollRoutes.openapi(
  createRoute({
    method: "get",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Get one poll with its vote counts",
    request: { params: IdParam },
    responses: { 200: json(PollDetail, "The poll"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const poll = await getPoll(c.req.valid("param").id);
    if (!poll) return c.json({ error: "Poll not found" }, 404);
    return c.json(withIsoDate(poll), 200);
  },
);

// CREATE
pollRoutes.openapi(
  createRoute({
    method: "post",
    path: "/polls",
    tags: ["Polls"],
    summary: "Create a poll",
    request: { body: { ...json(NewPoll, "The new poll"), required: true } },
    responses: { 201: json(PollDetail, "The created poll") },
  }),
  async (c) => {
    const { question, options } = c.req.valid("json");
    const poll = await createPoll(question, options);
    return c.json(withIsoDate((await getPoll(poll.id))!), 201);
  },
);

// CREATE a vote
pollRoutes.openapi(
  createRoute({
    method: "post",
    path: "/options/{id}/vote",
    tags: ["Polls"],
    summary: "Vote for an option",
    request: { params: IdParam },
    responses: { 200: json(PollDetail, "The poll with new counts"), 404: json(ErrorBody, "Option not found") },
  }),
  async (c) => {
    const pollId = await vote(c.req.valid("param").id);
    if (pollId === null) return c.json({ error: "Option not found" }, 404);

    const poll = withIsoDate((await getPoll(pollId))!);
    publish(pollId, "update", poll);
    return c.json(poll, 200);
  },
);

// UPDATE
pollRoutes.openapi(
  createRoute({
    method: "patch",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Change a poll's question",
    request: { params: IdParam, body: { ...json(EditPoll, "The new question"), required: true } },
    responses: { 200: json(PollDetail, "The updated poll"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const poll = await updatePoll(c.req.valid("param").id, c.req.valid("json").question);
    if (!poll) return c.json({ error: "Poll not found" }, 404);

    const detail = withIsoDate((await getPoll(poll.id))!);
    publish(poll.id, "update", detail);
    return c.json(detail, 200);
  },
);

// DELETE
pollRoutes.openapi(
  createRoute({
    method: "delete",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Delete a poll with its options and votes",
    request: { params: IdParam },
    responses: { 200: json(OkBody, "Deleted"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const id = c.req.valid("param").id;
    if (!(await deletePoll(id))) return c.json({ error: "Poll not found" }, 404);

    publish(id, "deleted", { id });
    return c.json({ ok: true }, 200);
  },
);

// LIVE: Server-Sent Events (not part of the OpenAPI contract).
pollRoutes.get("/polls/:id{[0-9]+}/stream", async (c) => {
  const id = Number(c.req.param("id"));
  const poll = await getPoll(id);
  if (!poll) return c.json({ error: "Poll not found" }, 404);

  return streamSSE(c, async (stream) => {
    // 1. Send the current counts straight away.
    await stream.writeSSE({ event: "update", data: JSON.stringify(poll) });

    // 2. Then forward every event published for this poll.
    const unsubscribe = subscribe(id, (event, data) => {
      stream.writeSSE({ event, data: JSON.stringify(data) });
    });
    stream.onAbort(unsubscribe); // tab closed: stop sending

    // 3. Keep the connection open. A ping every 15s stops proxies from closing it.
    while (!stream.aborted) {
      await stream.sleep(15_000);
      await stream.write(": ping\n\n");
    }
  });
});
```

New file `server/src/schemas.ts`:

```ts
import { z } from "@hono/zod-openapi";

// Bonus: the API contract. One Zod schema per shape of data.
// Zod checks requests, TypeScript gets the types, and the same schemas
// generate the OpenAPI document at /api/doc.

export const PollSummary = z
  .object({
    id: z.number().openapi({ example: 1 }),
    question: z.string().openapi({ example: "Tabs or spaces?" }),
    createdAt: z.string().openapi({ example: "2026-12-21T09:30:00.000Z" }),
  })
  .openapi("PollSummary");

export const OptionResult = z
  .object({
    id: z.number().openapi({ example: 1 }),
    label: z.string().openapi({ example: "Tabs" }),
    votes: z.number().openapi({ example: 12 }),
  })
  .openapi("OptionResult");

export const PollDetail = PollSummary.extend({ options: z.array(OptionResult) }).openapi("PollDetail");

export const NewPoll = z
  .object({
    question: z.string().trim().min(3).max(200).openapi({ example: "Tabs or spaces?" }),
    options: z.array(z.string().trim().min(1).max(80)).min(2).max(6).openapi({ example: ["Tabs", "Spaces"] }),
  })
  .openapi("NewPoll");

export const EditPoll = z
  .object({ question: z.string().trim().min(3).max(200).openapi({ example: "Which tool do you like most?" }) })
  .openapi("EditPoll");

export const IdParam = z.object({
  id: z.coerce.number().int().positive().openapi({ param: { name: "id", in: "path" }, example: 1 }),
});

export const ErrorBody = z.object({ error: z.string() }).openapi("Error");
export const OkBody = z.object({ ok: z.boolean() }).openapi("Ok");
```

**5.2 Docker.** Say: "One command runs the whole app like production: Postgres plus one Bun server that also serves the built page." On a PC with Docker: `docker compose up --build`, then http://localhost:3000. Point out why the `Dockerfile` copies the package lists before the code.

New file `.dockerignore`:

```text
node_modules
**/node_modules
**/dist
server/data
server/data.pid
.env
```

New file `Dockerfile`:

```dockerfile
# Bonus: one image. It builds the React app, then Bun serves the API and the built page.
FROM oven/bun:1
WORKDIR /app

# Copy the package lists first and install, so Docker caches this layer.
# Changing code later does not reinstall every package.
COPY package.json bun.lock ./
COPY server/package.json server/
COPY web/package.json web/
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
WORKDIR /app/server
# Create or update the tables, then start the server.
CMD ["sh", "-c", "bun x drizzle-kit push --force && bun src/index.ts"]
```

New file `docker-compose.yml`:

```yaml
# Bonus: run the whole app like production:  docker compose up --build
# Then open http://localhost:3000
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: poll
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 2s
      retries: 15

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:postgres@db:5432/poll
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
```

Change `server/src/index.ts`:

```diff
+import { serveStatic } from "hono/bun";
 import { app } from "./app";
 
+// Bonus (Docker): in production the same server also serves the built React app.
+if (process.env.NODE_ENV === "production") {
+  app.use("/*", serveStatic({ root: "../web/dist" }));
+}
+
 const port = Number(process.env.PORT ?? 3000);
 console.log(`API running on http://localhost:${port}`);
```

### 4:20 Wrap-up

What they built in 2 days: an API with full CRUD, a database, a React page, and live updates. Point to `docs/LIVE-POLL-FROM-SCRATCH.html` to read at home, and the bonus branch to explore. Collect feedback.
