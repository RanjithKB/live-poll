import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function App() {
  // useQuery: fetch the data, cache it, and tell us when it is loading or failed.
  const health = useQuery({
    queryKey: ["health"],
    queryFn: () => fetch("/api/health").then((res) => res.json()),
  });

  // The query key includes the name, so each name is fetched (and cached) once.
  const [name, setName] = useState("");
  const hello = useQuery({
    queryKey: ["hello", name],
    queryFn: () => fetch(`/api/hello/${name}`).then((res) => res.json()),
    enabled: name !== "", // do not fetch until there is a name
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
      <Card>
        <CardTitle>Say hello</CardTitle>
        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        {hello.data && <p className="mt-3 text-lg">{hello.data.message}</p>}
      </Card>
    </main>
  );
}
