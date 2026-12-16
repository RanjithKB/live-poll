import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function CreatePoll({ onCreated }: { onCreated: (id: number) => void }) {
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const create = useMutation({
    mutationFn: () => api.createPoll(question, options.filter((option) => option.trim())),
    onSuccess: (poll) => {
      queryClient.invalidateQueries({ queryKey: ["polls"] }); // the list is out of date: refetch it
      setQuestion("");
      setOptions(["", ""]);
      onCreated(poll.id);
    },
  });

  return (
    <Card>
      <CardTitle>New poll</CardTitle>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault(); // stop the browser reloading the page
          create.mutate();
        }}
      >
        <Input placeholder="Your question" value={question} onChange={(e) => setQuestion(e.target.value)} />
        {options.map((option, i) => (
          <Input
            key={i}
            placeholder={`Option ${i + 1}`}
            value={option}
            onChange={(e) => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))}
          />
        ))}
        <div className="flex gap-2">
          {options.length < 6 && (
            <Button type="button" variant="outline" onClick={() => setOptions([...options, ""])}>Add option</Button>
          )}
          <Button type="submit" disabled={create.isPending}>Create</Button>
        </div>
        {create.error && <p className="whitespace-pre-line text-sm text-red-600">{create.error.message}</p>}
      </form>
    </Card>
  );
}
