import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { streamSSE } from "hono/streaming";
import { publish, subscribe } from "./events";
import { createPoll, deletePoll, getPoll, listPolls, updatePoll, vote } from "./polls";
import { EditPoll, ErrorBody, IdParam, NewPoll, OkBody, PollDetail, PollSummary } from "./schemas";

// Bonus: the same API, written "contract first". Each route first declares
// what it accepts and returns (createRoute), then gets its handler.
// Hono checks every request against the contract before the handler runs.

const json = <T extends z.ZodType>(schema: T, description: string) => ({
  content: { "application/json": { schema } },
  description,
});

// JSON has no Date type: send dates as ISO text, as the contract says.
const withIsoDate = <T extends { createdAt: Date }>(row: T) => ({ ...row, createdAt: row.createdAt.toISOString() });

export const pollRoutes = new OpenAPIHono({
  // A request that breaks the contract gets a 400 with a readable message.
  defaultHook: (result, c) => {
    if (!result.success) return c.json({ error: z.prettifyError(result.error) }, 400);
  },
});

// READ all
pollRoutes.openapi(
  createRoute({
    method: "get",
    path: "/polls",
    tags: ["Polls"],
    summary: "List all polls, newest first",
    responses: { 200: json(z.array(PollSummary), "All polls") },
  }),
  async (c) => c.json((await listPolls()).map(withIsoDate), 200),
);

// READ one
pollRoutes.openapi(
  createRoute({
    method: "get",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Get one poll with its vote counts",
    request: { params: IdParam },
    responses: { 200: json(PollDetail, "The poll"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const poll = await getPoll(c.req.valid("param").id);
    if (!poll) return c.json({ error: "Poll not found" }, 404);
    return c.json(withIsoDate(poll), 200);
  },
);

// CREATE
pollRoutes.openapi(
  createRoute({
    method: "post",
    path: "/polls",
    tags: ["Polls"],
    summary: "Create a poll",
    request: { body: { ...json(NewPoll, "The new poll"), required: true } },
    responses: { 201: json(PollDetail, "The created poll") },
  }),
  async (c) => {
    const { question, options } = c.req.valid("json");
    const poll = await createPoll(question, options);
    return c.json(withIsoDate((await getPoll(poll.id))!), 201);
  },
);

// CREATE a vote
pollRoutes.openapi(
  createRoute({
    method: "post",
    path: "/options/{id}/vote",
    tags: ["Polls"],
    summary: "Vote for an option",
    request: { params: IdParam },
    responses: { 200: json(PollDetail, "The poll with new counts"), 404: json(ErrorBody, "Option not found") },
  }),
  async (c) => {
    const pollId = await vote(c.req.valid("param").id);
    if (pollId === null) return c.json({ error: "Option not found" }, 404);

    const poll = withIsoDate((await getPoll(pollId))!);
    publish(pollId, "update", poll);
    return c.json(poll, 200);
  },
);

// UPDATE
pollRoutes.openapi(
  createRoute({
    method: "patch",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Change a poll's question",
    request: { params: IdParam, body: { ...json(EditPoll, "The new question"), required: true } },
    responses: { 200: json(PollDetail, "The updated poll"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const poll = await updatePoll(c.req.valid("param").id, c.req.valid("json").question);
    if (!poll) return c.json({ error: "Poll not found" }, 404);

    const detail = withIsoDate((await getPoll(poll.id))!);
    publish(poll.id, "update", detail);
    return c.json(detail, 200);
  },
);

// DELETE
pollRoutes.openapi(
  createRoute({
    method: "delete",
    path: "/polls/{id}",
    tags: ["Polls"],
    summary: "Delete a poll with its options and votes",
    request: { params: IdParam },
    responses: { 200: json(OkBody, "Deleted"), 404: json(ErrorBody, "Poll not found") },
  }),
  async (c) => {
    const id = c.req.valid("param").id;
    if (!(await deletePoll(id))) return c.json({ error: "Poll not found" }, 404);

    publish(id, "deleted", { id });
    return c.json({ ok: true }, 200);
  },
);

// LIVE: Server-Sent Events (not part of the OpenAPI contract).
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
