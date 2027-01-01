"use client";

import { useState } from "react";
import { SentenceCard } from "@/src/components/sentences/sentence-card";
import { Button } from "@/src/components/ui/button";
import { useReferenceData } from "@/src/hooks/use-reference-data";
import type { ExampleSentence } from "@/src/types/dictionary";

export function SentencesTab({
  endpoint,
  preview = false,
  openAll,
}: {
  endpoint: string;
  preview?: boolean;
  openAll?: () => void;
}) {
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  const cursor = cursors.at(-1);
  const { data, error, retry } = useReferenceData<{
    sentences: ExampleSentence[];
    next: string | null;
  }>(cursor ? `${endpoint}&after=${encodeURIComponent(cursor)}` : endpoint);

  return (
    <div className="space-y-3" aria-live="polite">
      {error ? (
        <p>
          {error}{" "}
          <button className="underline" onClick={retry}>
            Retry
          </button>
        </p>
      ) : !data ? (
        <p className="text-neutral-300">Loading examples…</p>
      ) : data.sentences.length ? (
        <ul className="space-y-2">
          {data.sentences.slice(0, preview ? 3 : undefined).map((sentence) => (
            <SentenceCard key={sentence.id} sentence={sentence} />
          ))}
        </ul>
      ) : (
        <p className="text-neutral-300">
          No matching examples with a direct English translation on this page.
        </p>
      )}
      {preview ? (
        <button className="text-sm underline" onClick={openAll}>
          Open Sentences tab
        </button>
      ) : (
        (cursors.length > 1 || data?.next) && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={cursors.length === 1}
              onClick={() => setCursors(cursors.slice(0, -1))}
            >
              Previous
            </Button>
            <span className="text-sm">Page {cursors.length}</span>
            <Button
              size="sm"
              variant="outline"
              disabled={!data?.next}
              onClick={() => data?.next && setCursors([...cursors, data.next])}
            >
              Next
            </Button>
          </div>
        )
      )}
    </div>
  );
}
