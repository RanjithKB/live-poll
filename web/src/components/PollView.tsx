import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLivePoll } from "@/lib/useLivePoll";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
  const queryClient = useQueryClient();
  const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });
  const { connected, deleted, viewers } = useLivePoll(id); // live updates from the server

  // useMutation: send a change to the server. The server answers a vote
  // with the new counts, so we put them straight into the cache.
  const vote = useMutation({
    mutationFn: api.vote,
    onSuccess: (updated) => queryClient.setQueryData(["poll", id], updated),
  });

  // Edit the question: show a form, save it, put the answer in the cache.
  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState("");
  const update = useMutation({
    mutationFn: () => api.updatePoll(id, question),
    onSuccess: (updated) => {
      queryClient.setQueryData(["poll", id], updated);
      queryClient.invalidateQueries({ queryKey: ["polls"] }); // the list shows the question too
      setEditing(false);
    },
  });

  // Delete the poll, then go back to the list (which must refetch).
  const remove = useMutation({
    mutationFn: () => api.deletePoll(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["polls"] });
      onBack();
    },
  });

  if (deleted) {
    return (
      <Card>
        <p className="mb-4">This poll was deleted.</p>
        <Button variant="outline" onClick={onBack}>Back to polls</Button>
      </Card>
    );
  }
  if (isPending) return <Card>Loading...</Card>;
  if (error) return <Card className="text-red-600">{error.message}</Card>;

  const total = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <Card>
      <button className="mb-4 text-sm text-slate-500 hover:underline" onClick={onBack}>Back to polls</button>

      {editing ? (
        <form
          className="mb-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate();
          }}
        >
          <Input value={question} onChange={(e) => setQuestion(e.target.value)} />
          <Button type="submit" disabled={update.isPending}>Save</Button>
          <Button type="button" variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
        </form>
      ) : (
        <div className="mb-4 flex items-start justify-between gap-2">
          <CardTitle className="mb-0">{poll.question}</CardTitle>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setQuestion(poll.question);
                setEditing(true);
              }}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              disabled={remove.isPending}
              onClick={() => {
                if (confirm("Delete this poll and all its votes?")) remove.mutate();
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      )}
      {update.error && <p className="mb-4 whitespace-pre-line text-sm text-red-600">{update.error.message}</p>}

      <ul className="space-y-3">
        {poll.options.map((option) => {
          const percent = total ? Math.round((option.votes / total) * 100) : 0;
          return (
            <li key={option.id} className="flex items-center gap-3">
              <Button variant="outline" className="w-40 shrink-0" disabled={vote.isPending} onClick={() => vote.mutate(option.id)}>
                {option.label}
              </Button>
              <div className="h-6 flex-1 overflow-hidden rounded bg-slate-100">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-20 text-right text-sm tabular-nums">{option.votes} ({percent}%)</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-300"}`} />
        {connected ? "Live" : "Connecting..."} · {total} {total === 1 ? "vote" : "votes"} · {viewers} watching
      </p>
    </Card>
  );
}
