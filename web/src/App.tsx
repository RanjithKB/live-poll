import { useEffect, useState } from "react";
import { CreatePoll } from "@/components/CreatePoll";
import { PollList } from "@/components/PollList";
import { PollView } from "@/components/PollView";

// The open poll lives in the address, for example localhost:5173/#/poll/3,
// so a poll link can be shared.
function readPollId() {
  const match = location.hash.match(/^#\/poll\/(\d+)$/);
  return match ? Number(match[1]) : null;
}

export default function App() {
  const [pollId, setPollId] = useState(readPollId);

  // Back/forward buttons and pasted links change the address: follow them.
  useEffect(() => {
    const onChange = () => setPollId(readPollId());
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);

  const openPoll = (id: number | null) => {
    location.hash = id ? `/poll/${id}` : "";
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Live Poll</h1>
      {pollId ? (
        <PollView key={pollId} id={pollId} onBack={() => openPoll(null)} />
      ) : (
        <>
          <CreatePoll onCreated={openPoll} />
          <PollList onOpen={openPoll} />
        </>
      )}
    </main>
  );
}
