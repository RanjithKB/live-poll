import { OpenAPIHono } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import { logger } from "hono/logger";
import { pollRoutes } from "./routes";

// The Hono app: every API route will live here.
// Bonus: OpenAPIHono is Hono plus OpenAPI support.
export const app = new OpenAPIHono();

// Middleware: runs for every request and prints it in the terminal.
app.use(logger());

// A route = a method + a path + a function that returns a response.
app.get("/api/health", (c) => c.json({ ok: true, time: new Date().toISOString() }));

// ":name" is a path parameter: /api/hello/Asha gives name = "Asha".
app.get("/api/hello/:name", (c) => c.json({ message: `Hello ${c.req.param("name")}` }));

// All poll routes, under /api: /api/polls, /api/polls/1, ...
app.route("/api", pollRoutes);

// Bonus: the contract as an OpenAPI document, and Swagger UI to try it in the browser.
app.doc("/api/doc", { openapi: "3.0.0", info: { title: "Live Poll API", version: "1.0.0" } });
app.get("/api/ui", swaggerUI({ url: "/api/doc" }));
