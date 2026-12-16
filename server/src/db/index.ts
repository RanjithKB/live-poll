import { connect } from "./connect";
import * as schema from "./schema";

// The database connection, used by every query in the app.
// connect() picks real Postgres (Codespaces) or PGlite (lab PC).
export const db = connect(schema);
