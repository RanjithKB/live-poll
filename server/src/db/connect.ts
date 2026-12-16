// Provided file: you do not need to type this one.
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import postgres from "postgres";
import path from "node:path";
import { claimPglite } from "./guard";

// Two ways to reach Postgres, with the same SQL and the same code:
//  1. DATABASE_URL is set (Codespaces, Docker): a real Postgres server.
//  2. Not set (lab PC, nothing installed): PGlite, Postgres compiled to WebAssembly,
//     stored in the server/data folder.
export function connect<Schema extends Record<string, unknown>>(schema: Schema): PostgresJsDatabase<Schema> {
  const url = process.env.DATABASE_URL;
  if (url) return drizzlePostgres(postgres(url), { schema });

  claimPglite();
  const pglite = new PGlite(path.join(import.meta.dir, "../../data"));
  return drizzlePglite(pglite, { schema }) as unknown as PostgresJsDatabase<Schema>;
}
