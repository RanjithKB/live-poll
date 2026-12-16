import { Hono } from "hono";
import { logger } from "hono/logger";
import { pollRoutes } from "./routes";

// The Hono app: every API route will live here.
export const app = new Hono();

// Middleware: runs for every request and prints it in the terminal.
app.use(logger());

// A route = a method + a path + a function that returns a response.
app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));

// ":name" is a path parameter: /api/hello/Asha gives name = "Asha".
app.get("/api/hello/:name", (c) => c.json({ message: `Hello ${c.req.param("name")}` }));

// All poll routes, under /api: /api/polls, /api/polls/1, ...
app.route("/api", pollRoutes);
