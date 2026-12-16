// Small helpers that call our API. Each one returns the JSON the server sends,
// and throws an Error with the server's message when something goes wrong.

export type PollSummary = { id: number; question: string; createdAt: string };
export type Option = { id: number; label: string; votes: number };
export type Poll = PollSummary & { options: Option[] };

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export const api = {
  listPolls: () => request<PollSummary[]>("/polls"),
  getPoll: (id: number) => request<Poll>(`/polls/${id}`),
  createPoll: (question: string, options: string[]) => request<Poll>("/polls", "POST", { question, options }),
  vote: (optionId: number) => request<Poll>(`/options/${optionId}/vote`, "POST"),
  updatePoll: (id: number, question: string) => request<Poll>(`/polls/${id}`, "PATCH", { question }),
  deletePoll: (id: number) => request<{ ok: boolean }>(`/polls/${id}`, "DELETE"),
};
