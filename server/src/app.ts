import { Hono } from "hono";
import { logger } from "hono/logger";

// The Hono app: every API route will live here.
export const app = new Hono();

// Middleware: runs for every request and prints it in the terminal.
app.use(logger());

// A route = a method + a path + a function that returns a response.
app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
