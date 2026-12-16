import { useQuery } from "@tanstack/react-query";
import { Card, CardTitle } from "@/components/ui/card";

export default function App() {
  // useQuery: fetch the data, cache it, and tell us when it is loading or failed.
  const health = useQuery({
    queryKey: ["health"],
    queryFn: () => fetch("/api/health").then((res) => res.json()),
  });

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Live Poll</h1>
      <Card>
        <CardTitle>API status</CardTitle>
        {health.isPending && <p className="text-slate-500">Checking...</p>}
        {health.error && <p className="text-red-600">The API is down</p>}
        {health.data && <p className="text-emerald-600">The API is up · {health.data.time}</p>}
      </Card>
    </main>
  );
}
