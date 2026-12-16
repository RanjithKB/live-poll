// A tiny in-memory pub/sub ("publish/subscribe").
// Each open poll page subscribes to its poll. When something changes,
// we publish an event and every subscriber of that poll receives it.
// (With several servers you would use Postgres LISTEN/NOTIFY or Redis instead.)

type Listener = (event: string, data: unknown) => void;

// pollId -> the listeners watching that poll
const channels = new Map<number, Set<Listener>>();

export function subscribe(pollId: number, listener: Listener) {
  const listeners = channels.get(pollId) ?? new Set<Listener>();
  listeners.add(listener);
  channels.set(pollId, listeners);
  publish(pollId, "viewers", listeners.size); // one more person watching

  return function unsubscribe() {
    listeners.delete(listener);
    publish(pollId, "viewers", listeners.size); // one fewer
  };
}

export function publish(pollId: number, event: string, data: unknown) {
  for (const listener of channels.get(pollId) ?? []) listener(event, data);
}
