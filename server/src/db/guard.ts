// Provided file: you do not need to type this one.
//
// On a lab PC the database is PGlite: Postgres stored in the server/data folder.
// Only ONE program may open that folder at a time. Two at once (for example
// `bun run dev` and the playground) corrupt it. This file stops the second
// program with a clear message instead.
import fs from "node:fs";
import path from "node:path";

const pidFile = path.join(import.meta.dir, "../../data.pid");

function isRunning(pid: number) {
  try {
    process.kill(pid, 0); // signal 0 only checks that the process exists
    return true;
  } catch {
    return false;
  }
}

// Exit with a message if another program has the PGlite database open.
export function checkPglite() {
  if (process.env.DATABASE_URL) return; // real Postgres: many programs are fine
  const pid = fs.existsSync(pidFile) ? Number(fs.readFileSync(pidFile, "utf8")) : 0;
  if (pid && pid !== process.pid && isRunning(pid)) {
    console.error(
      `\nThe database is in use by another program (process ${pid}), probably \`bun run dev\`.\n` +
        "Stop it with Ctrl+C, run your command, then start it again.\n",
    );
    process.exit(1);
  }
}

// Mark the PGlite database as ours until this program exits.
export function claimPglite() {
  checkPglite();
  fs.writeFileSync(pidFile, String(process.pid));
  process.on("exit", () => {
    try {
      if (fs.readFileSync(pidFile, "utf8") === String(process.pid)) fs.unlinkSync(pidFile);
    } catch {}
  });
}

// `bun src/db/guard.ts` runs this check before drizzle-kit commands.
if (import.meta.main) checkPglite();
