import { Hono } from "hono";

// The Hono app: every API route will live here.
export const app = new Hono();

app.get("/api", (c) => c.text("Hello from Hono!"));
