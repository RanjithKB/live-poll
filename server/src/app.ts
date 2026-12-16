import { Hono } from "hono";

// The Hono app: every API route will live here.
export const app = new Hono();

// A route = a method + a path + a function that returns a response.
app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));
