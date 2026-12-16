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
