// Run with: bun server/src/db/playground.ts
// A scratch file: try queries, change them, run again.
import { getPoll, listPolls } from "../polls";

const all = await listPolls();
console.log("All polls:", all);

if (all[0]) {
  console.log("First poll with vote counts:", await getPoll(all[0].id));
}

process.exit(0);
