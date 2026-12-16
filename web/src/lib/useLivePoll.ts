import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Poll } from "./api";

// Opens a live connection (Server-Sent Events) for one poll.
// Each "update" event replaces the poll in the React Query cache,
// so the page redraws with the new counts by itself.
export function useLivePoll(id: number) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [viewers, setViewers] = useState(0);

  useEffect(() => {
    // EventSource is built into every browser and reconnects by itself.
    const source = new EventSource(`/api/polls/${id}/stream`);
    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    source.addEventListener("update", (e) => {
      queryClient.setQueryData(["poll", id], JSON.parse(e.data) as Poll);
    });
    source.addEventListener("viewers", (e) => setViewers(JSON.parse(e.data)));
    source.addEventListener("deleted", () => {
      setDeleted(true);
      source.close(); // nothing more will come for this poll
      queryClient.invalidateQueries({ queryKey: ["polls"] });
    });
    return () => source.close(); // leaving the page closes the connection
  }, [id, queryClient]);

  return { connected, deleted, viewers };
}
