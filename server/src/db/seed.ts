import { createPoll, listPolls } from "../polls";

// Adds one sample poll, only if there are none, so it is safe to run twice.
if ((await listPolls()).length === 0) {
  await createPoll("Which part of the stack are you most excited about?", [
    "Bun", "Hono", "Drizzle", "React Query", "Server-Sent Events",
  ]);
  console.log("Seeded one poll.");
} else {
  console.log("Polls already exist, nothing to seed.");
}
process.exit(0);
