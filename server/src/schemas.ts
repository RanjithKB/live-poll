import { z } from "@hono/zod-openapi";

// Bonus: the API contract. One Zod schema per shape of data.
// Zod checks requests, TypeScript gets the types, and the same schemas
// generate the OpenAPI document at /api/doc.

export const PollSummary = z
  .object({
    id: z.number().openapi({ example: 1 }),
    question: z.string().openapi({ example: "Tabs or spaces?" }),
    createdAt: z.string().openapi({ example: "2026-12-21T09:30:00.000Z" }),
  })
  .openapi("PollSummary");

export const OptionResult = z
  .object({
    id: z.number().openapi({ example: 1 }),
    label: z.string().openapi({ example: "Tabs" }),
    votes: z.number().openapi({ example: 12 }),
  })
  .openapi("OptionResult");

export const PollDetail = PollSummary.extend({ options: z.array(OptionResult) }).openapi("PollDetail");

export const NewPoll = z
  .object({
    question: z.string().trim().min(3).max(200).openapi({ example: "Tabs or spaces?" }),
    options: z.array(z.string().trim().min(1).max(80)).min(2).max(6).openapi({ example: ["Tabs", "Spaces"] }),
  })
  .openapi("NewPoll");

export const EditPoll = z
  .object({ question: z.string().trim().min(3).max(200).openapi({ example: "Which tool do you like most?" }) })
  .openapi("EditPoll");

export const IdParam = z.object({
  id: z.coerce.number().int().positive().openapi({ param: { name: "id", in: "path" }, example: 1 }),
});

export const ErrorBody = z.object({ error: z.string() }).openapi("Error");
export const OkBody = z.object({ ok: z.boolean() }).openapi("Ok");
