import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";

export function PollView({ id, onBack }: { id: number; onBack: () => void }) {
  const { data: poll, isPending, error } = useQuery({ queryKey: ["poll", id], queryFn: () => api.getPoll(id) });

  if (isPending) return <Card>Loading...</Card>;
  if (error) return <Card className="text-red-600">{error.message}</Card>;

  const total = poll.options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <Card>
      <button className="mb-4 text-sm text-slate-500 hover:underline" onClick={onBack}>Back to polls</button>
      <CardTitle>{poll.question}</CardTitle>
      <ul className="space-y-3">
        {poll.options.map((option) => {
          const percent = total ? Math.round((option.votes / total) * 100) : 0;
          return (
            <li key={option.id} className="flex items-center gap-3">
              <span className="w-40 shrink-0 font-medium">{option.label}</span>
              <div className="h-6 flex-1 overflow-hidden rounded bg-slate-100">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-20 text-right text-sm tabular-nums">{option.votes} ({percent}%)</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-slate-500">{total} {total === 1 ? "vote" : "votes"}</p>
    </Card>
  );
}
