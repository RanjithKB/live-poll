import { count, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { options, polls, votes } from "./db/schema";

// All database work lives in this file. Routes call these functions;
// they never write queries themselves.

// READ: all polls, newest first.
export async function listPolls() {
  return db.select().from(polls).orderBy(desc(polls.createdAt));
}

// READ: one poll with the vote count of each option, or null if it does not exist.
export async function getPoll(id: number) {
  const [poll] = await db.select().from(polls).where(eq(polls.id, id));
  if (!poll) return null;

  // LEFT JOIN keeps options with no votes yet (their count is 0).
  const results = await db
    .select({ id: options.id, label: options.label, votes: count(votes.id) })
    .from(options)
    .leftJoin(votes, eq(votes.optionId, options.id))
    .where(eq(options.pollId, id))
    .groupBy(options.id)
    .orderBy(options.id);

  return { ...poll, options: results };
}

// CREATE: a poll and its options.
// The transaction saves both or neither: never a poll without options.
export async function createPoll(question: string, labels: string[]) {
  return db.transaction(async (tx) => {
    const [poll] = await tx.insert(polls).values({ question }).returning();
    await tx.insert(options).values(labels.map((label) => ({ pollId: poll.id, label })));
    return poll;
  });
}

// CREATE: one vote. Returns the poll id, or null if the option does not exist.
export async function vote(optionId: number) {
  const [option] = await db.select().from(options).where(eq(options.id, optionId));
  if (!option) return null;
  await db.insert(votes).values({ optionId });
  return option.pollId;
}

// UPDATE: change a poll's question. Returns the updated poll, or null if it does not exist.
export async function updatePoll(id: number, question: string) {
  const [poll] = await db.update(polls).set({ question }).where(eq(polls.id, id)).returning();
  return poll ?? null;
}

// DELETE: remove a poll. Its options and votes go too (onDelete: "cascade").
// Returns true if a poll was deleted.
export async function deletePoll(id: number) {
  const deleted = await db.delete(polls).where(eq(polls.id, id)).returning();
  return deleted.length > 0;
}
