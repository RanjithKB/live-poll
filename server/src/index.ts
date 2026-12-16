import { app } from "./app";

const port = Number(process.env.PORT ?? 3000);
console.log(`API running on http://localhost:${port}`);

// Bun runs this object as a web server. No Express, no extra packages.
export default { port, fetch: app.fetch };
