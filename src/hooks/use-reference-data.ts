"use client";

import { useEffect, useState } from "react";

type Result<T> = { data?: T; error?: string };

export function useReferenceData<T>(url: string | null) {
  const [results, setResults] = useState<Record<string, Result<T>>>({});
  const [attempt, setAttempt] = useState(0);
  const current = url ? results[url] : undefined;
  const loaded = current?.data !== undefined;

  useEffect(() => {
    if (!url || loaded) return;
    const controller = new AbortController();
    async function read(key: string) {
      try {
        const response = await fetch(key, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error ?? "Data is temporarily unavailable.");
        if (!controller.signal.aborted)
          setResults((last) => ({ ...last, [key]: { data } }));
      } catch (error) {
        if (!controller.signal.aborted)
          setResults((last) => ({
            ...last,
            [key]: {
              error:
                error instanceof Error
                  ? error.message
                  : "Data is temporarily unavailable.",
            },
          }));
      }
    }
    void read(url);
    return () => controller.abort();
  }, [url, loaded, attempt]);

  return {
    data: current?.data,
    error: current?.error,
    retry() {
      if (!url) return;
      setResults((last) => {
        const next = { ...last };
        delete next[url];
        return next;
      });
      setAttempt((value) => value + 1);
    },
  };
}
