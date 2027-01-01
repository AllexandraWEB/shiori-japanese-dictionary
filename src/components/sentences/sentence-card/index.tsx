"use client";

import { Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Furigana } from "@/src/components/(japanese)/furigana";
import type { ExampleSentence } from "@/src/types/dictionary";

export function SentenceCard({ sentence }: { sentence: ExampleSentence }) {
  const [feedback, setFeedback] = useState("");
  const boundaries = [
    0,
    ...new Set(
      (sentence.matches ?? []).flatMap(({ start, end }) => [start, end]),
    ),
    sentence.japanese.length,
  ];
  const parts =
    sentence.furigana ??
    boundaries
      .slice(1)
      .flatMap((end, index) =>
        end > boundaries[index]
          ? [{ text: sentence.japanese.slice(boundaries[index], end) }]
          : [],
      );
  const positioned = [];
  let offset = 0;
  for (const part of parts) {
    positioned.push({ part, start: offset, end: offset + part.text.length });
    offset += part.text.length;
  }
  return (
    <li className="min-w-0 space-y-2 rounded-xl border border-neutral-800 p-4">
      <div className="flex items-start justify-between gap-2">
        <p lang="ja" className="wrap-anywhere text-lg leading-relaxed">
          {positioned.map(({ part, start, end }) => {
            const selected = sentence.matches?.some(
              (match) => match.start <= start && match.end >= end,
            );
            const content = <Furigana segments={[part]} />;
            return selected ? (
              <mark
                key={start}
                className="rounded-sm bg-blue-950 text-blue-200"
              >
                {content}
              </mark>
            ) : (
              <span key={start}>{content}</span>
            );
          })}
        </p>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Copy Japanese sentence"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(sentence.japanese);
              setFeedback("Copied.");
            } catch {
              setFeedback("Clipboard unavailable.");
            }
          }}
        >
          <Copy />
        </Button>
      </div>
      <p className="text-neutral-200">{sentence.english}</p>
      <p className="flex flex-wrap gap-x-2 text-xs text-neutral-400">
        <span>{sentence.source}</span>
        {sentence.furiganaEditor && (
          <span>Furigana by {sentence.furiganaEditor}</span>
        )}
        {[sentence.japaneseCredit, sentence.englishCredit].map(
          (credit, index) => (
            <span key={credit.id}>
              <a
                className="underline"
                href={`https://tatoeba.org/en/sentences/show/${credit.id}`}
              >
                {index === 0 ? "Japanese" : "English"} by{" "}
                {credit.owner ?? "Tatoeba contributor"}
              </a>{" "}
              <a
                className="underline"
                href={
                  credit.license.startsWith("CC0")
                    ? "https://creativecommons.org/publicdomain/zero/1.0/"
                    : "https://creativecommons.org/licenses/by/2.0/fr/"
                }
              >
                {credit.license}
              </a>
            </span>
          ),
        )}
      </p>
      {feedback && (
        <p role="status" className="text-xs">
          {feedback}
        </p>
      )}
    </li>
  );
}
