import { useEffect, useState } from "react";
import { getQueryLog, subscribeQueryLog, type QueryLogEntry } from "../lib/queryLog";

export function useQueryLog(): QueryLogEntry[] {
  const [entries, setEntries] = useState<QueryLogEntry[]>(getQueryLog);
  useEffect(() => subscribeQueryLog(setEntries), []);
  return entries;
}
