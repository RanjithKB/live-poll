import { app } from "./app";

const port = Number(process.env.PORT ?? 3000);
console.log(`API running on http://localhost:${port}`);

// Bun runs this object as a web server. No Express, no extra packages.
// idleTimeout: keep live (SSE) connections open longer than Bun's 10s default.
export default { port, fetch: app.fetch, idleTimeout: 60 };
