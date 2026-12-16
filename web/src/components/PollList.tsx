import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardTitle } from "@/components/ui/card";

export function PollList({ onOpen }: { onOpen: (id: number) => void }) {
  // The key ["polls"] names this data in the cache.
  const { data, isPending, error } = useQuery({ queryKey: ["polls"], queryFn: api.listPolls });

  return (
    <Card>
      <CardTitle>Polls</CardTitle>
      {isPending && <p className="text-slate-500">Loading...</p>}
      {error && <p className="text-red-600">{error.message}</p>}
      {data?.length === 0 && <p className="text-slate-500">No polls yet. Create one above.</p>}
      <ul className="space-y-2">
        {data?.map((poll) => (
          <li key={poll.id}>
            <button
              className="w-full rounded-md border border-slate-200 p-3 text-left hover:bg-slate-50"
              onClick={() => onOpen(poll.id)}
            >
              {poll.question}
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
