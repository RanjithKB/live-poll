import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { publish, subscribe } from "./events";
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

  const poll = await getPoll(pollId);
  publish(pollId, "update", poll); // tell everyone watching this poll
  return c.json(poll);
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

  const detail = await getPoll(poll.id);
  publish(poll.id, "update", detail); // everyone sees the new question
  return c.json(detail);
});

// DELETE a poll, with its options and votes.
pollRoutes.delete("/polls/:id{[0-9]+}", async (c) => {
  const id = Number(c.req.param("id"));
  const deleted = await deletePoll(id);
  if (!deleted) return c.json({ error: "Poll not found" }, 404);

  publish(id, "deleted", { id }); // pages showing this poll can say so
  return c.json({ ok: true });
});

// LIVE: Server-Sent Events. The browser keeps this request open,
// and we write an event down it every time the poll changes.
pollRoutes.get("/polls/:id{[0-9]+}/stream", async (c) => {
  const id = Number(c.req.param("id"));
  const poll = await getPoll(id);
  if (!poll) return c.json({ error: "Poll not found" }, 404);

  return streamSSE(c, async (stream) => {
    // 1. Send the current counts straight away.
    await stream.writeSSE({ event: "update", data: JSON.stringify(poll) });

    // 2. Then forward every event published for this poll.
    const unsubscribe = subscribe(id, (event, data) => {
      stream.writeSSE({ event, data: JSON.stringify(data) });
    });
    stream.onAbort(unsubscribe); // tab closed: stop sending

    // 3. Keep the connection open. A ping every 15s stops proxies from closing it.
    while (!stream.aborted) {
      await stream.sleep(15_000);
      await stream.write(": ping\n\n");
    }
  });
});
