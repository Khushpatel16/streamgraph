export interface QueryLogEntry {
  id: number;
  name: string;
  ms: number;
  at: string;
  ok: boolean;
}

type Listener = (entries: QueryLogEntry[]) => void;

let nextId = 0;
const MAX = 12;
const entries: QueryLogEntry[] = [];
const listeners = new Set<Listener>();

export function pushQueryLog(entry: Omit<QueryLogEntry, "id">) {
  entries.unshift({ ...entry, id: ++nextId });
  if (entries.length > MAX) entries.length = MAX;
  listeners.forEach((l) => l([...entries]));
}

export function getQueryLog(): QueryLogEntry[] {
  return [...entries];
}

export function subscribeQueryLog(listener: Listener): () => void {
  listeners.add(listener);
  listener(getQueryLog());
  return () => listeners.delete(listener);
}
