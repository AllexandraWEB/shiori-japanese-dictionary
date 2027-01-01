"use client";

import Link from "next/link";
import { useState } from "react";
import { useReferenceData } from "@/src/hooks/use-reference-data";
import { Button } from "@/src/components/ui/button";

type Compounds = {
  entries: { id: string; word: string; reading: string; definition?: string }[];
  hasNextPage: boolean;
};

export function KanjiCompounds({ character }: { character: string }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { data, error, retry } = useReferenceData<Compounds>(
    open
      ? `/api/kanji/${encodeURIComponent(character)}/compounds?page=${page}`
      : null,
  );
  return (
    <details
      className="rounded-xl border border-neutral-800 p-3"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer">Compounds</summary>
      <div className="mt-3 space-y-3 text-sm" aria-live="polite">
        {error ? (
          <p>
            {error}{" "}
            <button className="underline" onClick={retry}>
              Retry
            </button>
          </p>
        ) : !data ? (
          <p>Loading compounds…</p>
        ) : (
          <>
            {data.entries.length ? (
              <ul className="divide-y divide-neutral-800">
                {data.entries.map(({ id, word, reading, definition }) => (
                  <li key={id} className="space-y-1 py-2">
                    <Link
                      prefetch={false}
                      href={`/dictionary/${encodeURIComponent(id)}?${new URLSearchParams({ q: `*${character}*`, word, page: String(page) })}`}
                      className="underline"
                      lang="ja"
                    >
                      {word}
                    </Link>{" "}
                    <span lang="ja" className="text-neutral-300">
                      {reading}
                    </span>
                    {definition && (
                      <p className="text-neutral-300">{definition}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No compounds found on this page.</p>
            )}
            {(page > 1 || data.hasNextPage) && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span>Page {page}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!data.hasNextPage}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </details>
  );
}
