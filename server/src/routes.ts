import { Hono } from "hono";
import { z } from "zod";
import { createPoll, deletePoll, getPoll, listPolls, updatePoll, vote } from "./polls";

export const pollRoutes = new Hono();

// What a new poll must look like. Zod checks the data and explains what is wrong.
const NewPoll = z.object({
  question: z.string().trim().min(3).max(200),
  options: z.array(z.string().trim().min(1).max(80)).min(2).max(6),
});

// READ all
pollRoutes.get("/polls", async (c) => {
  return c.json(await listPolls());
});

// READ one. {[0-9]+} means ":id" only matches numbers: /polls/abc is a 404.
pollRoutes.get("/polls/:id{[0-9]+}", async (c) => {
  const poll = await getPoll(Number(c.req.param("id")));
  if (!poll) return c.json({ error: "Poll not found" }, 404);
  return c.json(poll);
});

// CREATE
pollRoutes.post("/polls", async (c) => {
  const result = NewPoll.safeParse(await c.req.json());
  if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);

  const poll = await createPoll(result.data.question, result.data.options);
  return c.json(await getPoll(poll.id), 201);
});

// CREATE a vote for one option. Answers with the poll and its new counts.
pollRoutes.post("/options/:id{[0-9]+}/vote", async (c) => {
  const pollId = await vote(Number(c.req.param("id")));
  if (pollId === null) return c.json({ error: "Option not found" }, 404);
  return c.json(await getPoll(pollId));
});

// What an edit must look like: just a new question.
const EditPoll = z.object({
  question: z.string().trim().min(3).max(200),
});

// UPDATE a poll's question.
pollRoutes.patch("/polls/:id{[0-9]+}", async (c) => {
  const result = EditPoll.safeParse(await c.req.json());
  if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);

  const poll = await updatePoll(Number(c.req.param("id")), result.data.question);
  if (!poll) return c.json({ error: "Poll not found" }, 404);
  return c.json(await getPoll(poll.id));
});

// DELETE a poll, with its options and votes.
pollRoutes.delete("/polls/:id{[0-9]+}", async (c) => {
  const deleted = await deletePoll(Number(c.req.param("id")));
  if (!deleted) return c.json({ error: "Poll not found" }, 404);
  return c.json({ ok: true });
});
